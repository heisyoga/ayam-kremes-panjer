<?php

namespace App\Http\Controllers;

use App\Repositories\KremesRepository;
use Illuminate\Contracts\View\View;

class HomeController extends Controller
{
    public function __invoke(KremesRepository $repo): View
    {
        return view('home', [
            'kremes' => $repo->forFrontend(),
        ]);
    }
}
