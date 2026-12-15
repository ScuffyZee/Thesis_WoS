<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            // Drop the fixed PC-specific spec columns
            $table->dropColumn([
                'spec_os',
                'spec_cpu',
                'spec_ram',
                'spec_motherboard',
                'spec_graphics',
                'spec_storage',
                'spec_keyboard',
                'spec_mouse',
            ]);

            // Add a flexible JSON column for any asset type's specifications
            $table->json('specifications')->nullable()->after('serial_number');
        });
    }

    public function down(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropColumn('specifications');

            $table->string('spec_os')->nullable()->after('serial_number');
            $table->string('spec_cpu')->nullable()->after('spec_os');
            $table->string('spec_ram')->nullable()->after('spec_cpu');
            $table->string('spec_motherboard')->nullable()->after('spec_ram');
            $table->string('spec_graphics')->nullable()->after('spec_motherboard');
            $table->string('spec_storage')->nullable()->after('spec_graphics');
            $table->string('spec_keyboard')->nullable()->after('spec_storage');
            $table->string('spec_mouse')->nullable()->after('spec_keyboard');
        });
    }
};
