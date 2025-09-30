<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SocialAuthController extends Controller
{
    public function redirectToGoogle()
    {
        return Socialite::driver('google')->redirect();
    }

    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')->user();
            
            // Check if user already exists
            $user = User::where('email', $googleUser->email)->first();
            
            if ($user) {
                // Update Google ID if not set
                if (!$user->google_id) {
                    $user->update(['google_id' => $googleUser->id]);
                }
            } else {
                // Create new user - OAuth users don't get a password initially
                $user = User::create([
                    'name' => $googleUser->name,
                    'email' => $googleUser->email,
                    'google_id' => $googleUser->id,
                    'password' => null, // No password for OAuth-only users
                    'email_verified_at' => now(),
                ]);
            }

            // Create tokens using the same method as regular login
            $accessToken = $user->createToken(
                'access_token',
                ['*'],
                now()->addMinutes(config('sanctum.access_token_expiration', 15))
            );
            
            $refreshToken = $user->createRefreshToken('Google OAuth');

            // Encode tokens for frontend
            $tokenData = [
                'access_token' => $accessToken->plainTextToken,
                'refresh_token' => $refreshToken->token,
                'token_type' => 'Bearer',
                'expires_in' => config('sanctum.access_token_expiration', 15) * 60,
                'user' => $user,
            ];
            
            $encodedTokens = base64_encode(json_encode($tokenData));

            // Redirect to frontend with token
            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/auth/callback?tokens=' . $encodedTokens);
            
        } catch (\Exception $e) {
            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/login?error=oauth_failed');
        }
    }
}
