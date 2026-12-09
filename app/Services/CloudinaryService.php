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
     * Upload any file type (PDF, DOCX, PPTX, etc.) to Cloudinary as a raw resource.
     * Returns the secure URL.
     *
     * @return array{url: string, file_name: string, file_type: string, file_size: int}
     */
    public function uploadRaw(UploadedFile $file, string $folder = 'wos'): array
    {
        try {
            $result = $this->cloudinary->uploadApi()->upload(
                $file->getRealPath(),
                [
                    'folder'        => $folder,
                    'resource_type' => 'raw',
                    'public_id'     => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                    'use_filename'  => true,
                    'unique_filename' => true,
                ]
            );

            return [
                'url'       => $result['secure_url'],
                'file_name' => $file->getClientOriginalName(),
                'file_type' => $file->getMimeType() ?? $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ];
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Cloudinary raw upload failed', [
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

    /**
     * Delete a raw file from Cloudinary by its URL.
     */
    public function deleteRaw(string $url): void
    {
        if (preg_match('/\/raw\/upload\/(?:v\d+\/)?(.+)$/i', $url, $matches)) {
            $this->cloudinary->uploadApi()->destroy($matches[1], ['resource_type' => 'raw']);
        }
    }
}
