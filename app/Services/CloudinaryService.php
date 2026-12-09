<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;

class CloudinaryService
{
    private Cloudinary $cloudinary;

    public function __construct()
    {
        $this->cloudinary = new Cloudinary([
            'cloud' => [
                'cloud_name' => config('services.cloudinary.cloud_name'),
                'api_key'    => config('services.cloudinary.api_key'),
                'api_secret' => config('services.cloudinary.api_secret'),
            ],
            'url' => [
                'secure' => true,
            ],
        ]);
    }

    /**
     * Upload a file to Cloudinary and return its secure URL.
     *
     * @param  UploadedFile  $file
     * @param  string        $folder  Cloudinary folder to organize uploads
     * @return string                 Secure HTTPS URL
     */
    public function upload(UploadedFile $file, string $folder = 'wos'): string
    {
        try {
            $result = $this->cloudinary->uploadApi()->upload(
                $file->getRealPath(),
                [
                    'folder'        => $folder,
                    'resource_type' => 'image',
                    'quality'       => 'auto',
                    'fetch_format'  => 'auto',
                ]
            );

            return $result['secure_url'];
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Cloudinary upload failed', [
                'message' => $e->getMessage(),
                'folder'  => $folder,
                'file'    => $file->getClientOriginalName(),
            ]);
            throw $e;
        }
    }

    /**
     * Delete an image from Cloudinary by its URL.
     * Extracts the public_id from the URL automatically.
     */
    public function delete(string $url): void
    {
        // Extract public_id from URL e.g. "wos/avatars/abc123"
        if (preg_match('/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i', $url, $matches)) {
            $this->cloudinary->uploadApi()->destroy($matches[1]);
        }
    }
}
