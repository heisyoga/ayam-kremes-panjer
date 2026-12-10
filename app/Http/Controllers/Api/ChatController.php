<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\KremesAssistant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Proxy KremesBot ke endpoint OpenAI-Compatible.
 * - Kredensial hanya dari .env → config/ai.php, tidak pernah dikirim ke browser.
 * - Guardrail: lihat App\Support\KremesAssistant (prompt, sanitasi input, filter output).
 * - Rate limit: lihat routes/web.php (throttle).
 */
class ChatController extends Controller
{
    public function __invoke(Request $request, KremesAssistant $bot): JsonResponse
    {
        $validated = $request->validate([
            'messages' => ['required', 'array', 'min:1', 'max:40'],
            'messages.*.role' => ['required', 'string'],
            'messages.*.content' => ['required', 'string', 'max:4000'],
        ]);

        $baseUrl = rtrim((string) config('ai.base_url'), '/');
        $apiKey = config('ai.api_key');
        if ($baseUrl === '' || empty($apiKey)) {
            return response()->json(['reply' => null, 'error' => 'AI belum dikonfigurasi.'], 503);
        }

        // Batas global (semua pengunjung) agar tidak melewati kuota akun penyedia.
        $perMinute = (int) config('ai.global_per_minute', 30);
        if ($perMinute > 0 && ! RateLimiter::attempt('kremesbot:global', $perMinute, fn () => true, 60)) {
            return response()->json(['reply' => null, 'error' => 'Asisten sedang ramai, coba sebentar lagi.'], 429);
        }

        $messages = $bot->sanitizeMessages($validated['messages']);
        if (! $messages || end($messages)['role'] !== 'user') {
            return response()->json(['reply' => null, 'error' => 'Pesan kosong.'], 422);
        }

        $payload = [
            'messages' => array_merge([['role' => 'system', 'content' => $bot->systemPrompt()]], $messages),
            'temperature' => (float) config('ai.temperature'),
            'max_tokens' => (int) config('ai.max_tokens'),
            'stream' => false,
        ];

        // Model utama, lalu model cadangan (jika diisi) bila provider gagal.
        $models = array_values(array_unique(array_filter([config('ai.model'), config('ai.fallback_model')])));
        $response = null;
        foreach ($models as $model) {
            try {
                $response = Http::withToken($apiKey)
                    ->acceptJson()
                    ->timeout((int) config('ai.timeout'))
                    ->retry(1, 400, throw: false)
                    ->post($baseUrl . '/chat/completions', ['model' => $model] + $payload);
            } catch (\Throwable $e) {
                Log::warning('KremesBot: server AI tidak dapat dihubungi', ['model' => $model, 'error' => $e->getMessage()]);
                $response = null;
                continue;
            }
            if ($response->successful()) {
                break;
            }
            Log::warning('KremesBot: status ' . $response->status(), ['model' => $model, 'body' => mb_substr($response->body(), 0, 500)]);
            // 4xx = masalah permintaan/kunci/kuota akun (429 berlaku untuk semua model) → jangan coba model lain.
            if ($response->clientError()) {
                break;
            }
        }

        if (! $response) {
            return response()->json(['reply' => null, 'error' => 'Server AI tidak dapat dihubungi.'], 502);
        }
        if ($response->failed()) {
            return response()->json(['reply' => null, 'error' => 'Server AI sedang sibuk.'], 502);
        }

        $choice = data_get($response->json(), 'choices.0', []);
        $reply = $bot->sanitizeReply((string) data_get($choice, 'message.content', ''));

        if ($reply === '') {
            // Model kehabisan token saat "berpikir" atau jawaban terfilter seluruhnya.
            Log::info('KremesBot: jawaban kosong', ['finish' => data_get($choice, 'finish_reason')]);

            return response()->json(['reply' => null, 'error' => 'Jawaban kosong.'], 502);
        }

        return response()->json(['reply' => $reply], 200, ['Cache-Control' => 'no-store']);
    }
}
