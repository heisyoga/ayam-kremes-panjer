<?php

return [
    // Endpoint OpenAI-Compatible. Kredensial hanya dari .env, tidak pernah dikirim ke browser.
    'base_url' => env('AI_BASE_URL', 'https://api.vengetic.biz.id/v1'),
    'api_key' => env('AI_API_KEY'),
    'model' => env('AI_MODEL_NAME', 'Kimi-K2.7-Vengetic'),
    // Model cadangan bila model utama gagal di sisi provider (opsional).
    'fallback_model' => env('AI_FALLBACK_MODEL', 'MiniMax-M3-Vengetic'),
    // Batas akun penyedia 35 permintaan/menit → batas global situs di bawahnya; sisanya dijawab data lokal.
    'global_per_minute' => (int) env('AI_GLOBAL_PER_MINUTE', 30),
    // Batas per pengunjung (sesi browser) dan per IP (longgar, untuk Wi-Fi bersama).
    'per_visitor_per_minute' => (int) env('AI_PER_VISITOR_PER_MINUTE', 20),
    'per_ip_per_minute' => (int) env('AI_PER_IP_PER_MINUTE', 60),

    // Konteks model ±128k token; output maks 8.192 token.
    'context_window' => (int) env('AI_CONTEXT_WINDOW', 128000),
    'max_tokens' => (int) env('AI_MAX_TOKENS', 1024),   // jawaban dibatasi singkat oleh prompt; ruang cukup bila model "berpikir" dulu
    'temperature' => (float) env('AI_TEMPERATURE', 0.3),
    'timeout' => (int) env('AI_TIMEOUT', 45),

    // Guardrail input/output
    'history_messages' => (int) env('AI_HISTORY_MESSAGES', 12),
    'max_input_chars' => (int) env('AI_MAX_INPUT_CHARS', 1000),
    'max_history_chars' => (int) env('AI_MAX_HISTORY_CHARS', 12000),
    'max_reply_chars' => (int) env('AI_MAX_REPLY_CHARS', 2500),
];
