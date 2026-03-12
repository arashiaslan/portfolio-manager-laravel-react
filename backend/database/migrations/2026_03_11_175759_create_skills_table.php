<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skills', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('category')->default('other'); // frontend, backend, tools, other
            $table->integer('proficiency')->default(50); // 0-100 percentage
            $table->string('level')->default('intermediate'); // beginner, elementary, intermediate, advanced, expert
            $table->string('icon_url')->nullable();
            $table->string('icon_type')->default('url'); // url, upload
            $table->string('color')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_visible')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('skills');
    }
};
