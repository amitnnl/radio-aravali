<?php
// backend/controllers/StudioController.php
require_once __DIR__ . '/ApiController.php';

class StudioController extends ApiController {

    public function getPlaylist() {
        $stmt = $this->db->query("SELECT id, title, artist, file_url, duration FROM playlist_songs ORDER BY created_at ASC");
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $this->jsonResponse([ "status" => "success", "data" => $results ]);
    }

    public function addSong() {
        // Prevent CORS issues when uploading files
        header("Access-Control-Allow-Origin: *");
        
        // Handle standard JSON payload for URLs
        if (strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false) {
            $data = $this->getPostData();
            if (empty($data['title']) || empty($data['file_url'])) {
                $this->jsonResponse(["status" => "error", "message" => "Title and File URL are required."], 400);
            }
            
            $stmt = $this->db->prepare("INSERT INTO playlist_songs (title, artist, file_url) VALUES (:title, :artist, :file_url)");
            $success = $stmt->execute([
                ':title' => $data['title'],
                ':artist' => $data['artist'] ?? 'Unknown Artist',
                ':file_url' => $data['file_url']
            ]);
            
            if ($success) {
                $this->jsonResponse(["status" => "success", "message" => "Song added to scheduled playlist!"]);
            } else {
                $this->jsonResponse(["status" => "error", "message" => "Database error."], 500);
            }
        } 
        // Handle raw file uploads (multipart/form-data)
        else {
            if (!isset($_FILES['audio_file'])) {
                $this->jsonResponse(["status" => "error", "message" => "No file uploaded."], 400);
            }
            
            $uploadDir = __DIR__ . '/../uploads/audio/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            
            $file = $_FILES['audio_file'];
            $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            
            if (!in_array($extension, ['mp3', 'wav', 'ogg', 'aac'])) {
                $this->jsonResponse(["status" => "error", "message" => "Invalid audio format. Allowed: MP3, WAV, OGG, AAC."], 400);
            }
            
            // Unique filename to prevent overwrites
            $filename = uniqid('track_') . '.' . $extension;
            $destination = $uploadDir . $filename;
            
            if (move_uploaded_file($file['tmp_name'], $destination)) {
                $title = $_POST['title'] ?? pathinfo($file['name'], PATHINFO_FILENAME);
                $artist = $_POST['artist'] ?? 'Local Upload';
                $fileUrl = 'http://localhost:8000/uploads/audio/' . $filename;
                
                $stmt = $this->db->prepare("INSERT INTO playlist_songs (title, artist, file_url) VALUES (:title, :artist, :file_url)");
                $success = $stmt->execute([
                    ':title' => $title,
                    ':artist' => $artist,
                    ':file_url' => $fileUrl
                ]);
                
                $this->jsonResponse(["status" => "success", "message" => "File uploaded and added to playlist!"]);
            } else {
                $this->jsonResponse(["status" => "error", "message" => "Failed to move uploaded file."], 500);
            }
        }
    }

    public function removeSong($id) {
        // Also fetch to delete file if it's local
        $stmt = $this->db->prepare("SELECT file_url FROM playlist_songs WHERE id = :id");
        $stmt->execute([':id' => $id]);
        $song = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($song && strpos($song['file_url'], 'http://localhost:8000/uploads/audio/') !== false) {
            $filename = basename($song['file_url']);
            $filepath = __DIR__ . '/../uploads/audio/' . $filename;
            if (file_exists($filepath)) unlink($filepath);
        }

        $stmtDelete = $this->db->prepare("DELETE FROM playlist_songs WHERE id = :id");
        if ($stmtDelete->execute([':id' => $id])) {
            $this->jsonResponse(["status" => "success", "message" => "Song removed."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to delete song."], 500);
        }
    }
}
?>
