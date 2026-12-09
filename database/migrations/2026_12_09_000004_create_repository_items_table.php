<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('repository_items', function (Blueprint $table) {
            $table->id();

            $table->string('title');
            $table->string('tag');                      // e.g. CMO, MISO Form, Manual, PPT-Template

            // File metadata
            $table->string('file_name');                // original filename e.g. MISO-PPT Template.pptx
            $table->string('file_url');                 // Cloudinary secure URL
            $table->string('file_type')->nullable();    // mime type
            $table->unsignedBigInteger('file_size')->nullable(); // bytes

            // Content
            $table->text('description')->nullable();

            // Authorship
            $table->string('created_by')->nullable();   // user name at time of upload
            $table->string('last_edited_by')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('repository_items');
    }
};
