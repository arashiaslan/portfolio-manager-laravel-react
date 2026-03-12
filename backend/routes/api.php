<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExperienceController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SkillController;
use App\Http\Controllers\Api\Public\PublicController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ---------------------------------------------------------------------------
// Public Routes — no authentication required
// ---------------------------------------------------------------------------
Route::prefix('public')->name('public.')->group(function () {
    Route::get('/home',                 [PublicController::class, 'home'])->name('home');
    Route::get('/profile',              [PublicController::class, 'profile'])->name('profile');
    Route::get('/projects',             [PublicController::class, 'projects'])->name('projects');
    Route::get('/projects/categories',  [PublicController::class, 'projectCategories'])->name('projects.categories');
    Route::get('/projects/{slug}',      [PublicController::class, 'project'])->name('projects.show');
    Route::get('/skills',               [PublicController::class, 'skills'])->name('skills');
    Route::get('/experiences',          [PublicController::class, 'experiences'])->name('experiences');
    Route::get('/about',                [PublicController::class, 'about'])->name('about');
    Route::get('/resume',               [PublicController::class, 'resume'])->name('resume');
    Route::get('/settings',             [PublicController::class, 'settings'])->name('settings');
    Route::post('/contact',             [PublicController::class, 'contact'])->name('contact');
});

// ---------------------------------------------------------------------------
// Authentication Routes — unauthenticated
// ---------------------------------------------------------------------------
Route::prefix('auth')->name('auth.')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->name('login');
});

// ---------------------------------------------------------------------------
// Protected Admin Routes — requires Sanctum token
// ---------------------------------------------------------------------------
Route::middleware('auth:sanctum')->group(function () {

    // -------------------------------------------------------------------------
    // Auth
    // -------------------------------------------------------------------------
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('/logout',          [AuthController::class, 'logout'])->name('logout');
        Route::get('/me',               [AuthController::class, 'me'])->name('me');
        Route::put('/password',         [AuthController::class, 'changePassword'])->name('password');
    });

    // -------------------------------------------------------------------------
    // Admin routes
    // -------------------------------------------------------------------------
    Route::prefix('admin')->name('admin.')->group(function () {

        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // -----------------------------------------------------------------------
        // Profile
        // -----------------------------------------------------------------------
        Route::prefix('profile')->name('profile.')->group(function () {
            Route::get('/',             [ProfileController::class, 'show'])->name('show');
            Route::post('/',            [ProfileController::class, 'update'])->name('update');
            Route::delete('/photo',     [ProfileController::class, 'deletePhoto'])->name('photo.delete');
            Route::delete('/cv',        [ProfileController::class, 'deleteCv'])->name('cv.delete');
        });

        // -----------------------------------------------------------------------
        // Projects
        // -----------------------------------------------------------------------
        Route::prefix('projects')->name('projects.')->group(function () {
            Route::get('/categories',                   [ProjectController::class, 'categories'])->name('categories');
            Route::post('/reorder',                     [ProjectController::class, 'reorder'])->name('reorder');
            Route::get('/',                             [ProjectController::class, 'index'])->name('index');
            Route::post('/',                            [ProjectController::class, 'store'])->name('store');
            Route::get('/{project}',                    [ProjectController::class, 'show'])->name('show');
            Route::post('/{project}',                   [ProjectController::class, 'update'])->name('update');
            Route::delete('/{project}',                 [ProjectController::class, 'destroy'])->name('destroy');
            Route::patch('/{project}/toggle-featured',  [ProjectController::class, 'toggleFeatured'])->name('toggle-featured');
            Route::patch('/{project}/toggle-status',    [ProjectController::class, 'toggleStatus'])->name('toggle-status');
            Route::delete('/{project}/images/{image}',  [ProjectController::class, 'destroyImage'])->name('images.destroy');
        });

        // -----------------------------------------------------------------------
        // Skills
        // -----------------------------------------------------------------------
        Route::prefix('skills')->name('skills.')->group(function () {
            Route::get('/categories',                       [SkillController::class, 'categories'])->name('categories');
            Route::get('/levels',                           [SkillController::class, 'levels'])->name('levels');
            Route::post('/reorder',                         [SkillController::class, 'reorder'])->name('reorder');
            Route::get('/',                                 [SkillController::class, 'index'])->name('index');
            Route::post('/',                                [SkillController::class, 'store'])->name('store');
            Route::get('/{skill}',                          [SkillController::class, 'show'])->name('show');
            Route::post('/{skill}',                         [SkillController::class, 'update'])->name('update');
            Route::delete('/{skill}',                       [SkillController::class, 'destroy'])->name('destroy');
            Route::patch('/{skill}/toggle-visibility',      [SkillController::class, 'toggleVisibility'])->name('toggle-visibility');
        });

        // -----------------------------------------------------------------------
        // Experiences
        // -----------------------------------------------------------------------
        Route::prefix('experiences')->name('experiences.')->group(function () {
            Route::get('/work',         [ExperienceController::class, 'work'])->name('work');
            Route::get('/education',    [ExperienceController::class, 'education'])->name('education');
            Route::post('/reorder',     [ExperienceController::class, 'reorder'])->name('reorder');
            Route::get('/',             [ExperienceController::class, 'index'])->name('index');
            Route::post('/',            [ExperienceController::class, 'store'])->name('store');
            Route::get('/{experience}', [ExperienceController::class, 'show'])->name('show');
            Route::post('/{experience}',[ExperienceController::class, 'update'])->name('update');
            Route::delete('/{experience}', [ExperienceController::class, 'destroy'])->name('destroy');
        });

        // -----------------------------------------------------------------------
        // Messages
        // -----------------------------------------------------------------------
        Route::prefix('messages')->name('messages.')->group(function () {
            Route::get('/stats',                    [MessageController::class, 'stats'])->name('stats');
            Route::post('/mark-all-read',           [MessageController::class, 'markAllRead'])->name('mark-all-read');
            Route::post('/bulk-read',               [MessageController::class, 'bulkMarkRead'])->name('bulk-read');
            Route::delete('/bulk',                  [MessageController::class, 'bulkDestroy'])->name('bulk-destroy');
            Route::get('/',                         [MessageController::class, 'index'])->name('index');
            Route::get('/{message}',                [MessageController::class, 'show'])->name('show');
            Route::patch('/{message}/read',         [MessageController::class, 'markRead'])->name('mark-read');
            Route::patch('/{message}/unread',       [MessageController::class, 'markUnread'])->name('mark-unread');
            Route::delete('/{message}',             [MessageController::class, 'destroy'])->name('destroy');
        });

        // -----------------------------------------------------------------------
        // Settings
        // -----------------------------------------------------------------------
        Route::prefix('settings')->name('settings.')->group(function () {
            Route::get('/flat',         [SettingsController::class, 'flat'])->name('flat');
            Route::get('/groups',       [SettingsController::class, 'groups'])->name('groups');
            Route::post('/reset',       [SettingsController::class, 'reset'])->name('reset');
            Route::get('/',             [SettingsController::class, 'index'])->name('index');
            Route::put('/',             [SettingsController::class, 'update'])->name('update');
            Route::put('/{key}',        [SettingsController::class, 'updateSingle'])->name('update-single');
        });
    });
});
