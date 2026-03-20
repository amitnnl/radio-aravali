<?php
// backend/controllers/SettingsController.php
require_once __DIR__ . '/ApiController.php';

class SettingsController extends ApiController {

    public function updateSettings() {
        header("Access-Control-Allow-Origin: *");
        $data = strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false ? $this->getPostData() : $_POST;
        
        // Handle File Upload specifically for Home Banner if present
        if (isset($_FILES['home_banner_file']) && $_FILES['home_banner_file']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = __DIR__ . '/../uploads/images/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            
            $file = $_FILES['home_banner_file'];
            $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
                $filename = uniqid('banner_') . '.' . $extension;
                if (move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
                    $data['home_banner'] = 'http://localhost:8000/uploads/images/' . $filename;
                }
            }
        }

        if (empty($data) || !is_array($data)) {
            $this->jsonResponse(["status" => "error", "message" => "No data provided."], 400);
        }

        try {
            $this->db->beginTransaction();

            $stmt = $this->db->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (:key, :value) ON DUPLICATE KEY UPDATE setting_value = :value_update");

            foreach ($data as $key => $value) {
                // Ensure we don't accidentally insert internal PHP variables
                if(in_array($key, ['streaming_url', 'whatsapp_number', 'home_banner'])) {
                    $stmt->bindParam(':key', $key);
                    $stmt->bindParam(':value', $value);
                    $stmt->bindParam(':value_update', $value);
                    $stmt->execute();
                }
            }

            $this->db->commit();
            $this->jsonResponse(["status" => "success", "message" => "Settings updated successfully!"]);
            
        } catch (Exception $e) {
            $this->db->rollBack();
            $this->jsonResponse(["status" => "error", "message" => "Failed to update settings.", "error" => $e->getMessage()], 500);
        }
    }
}
?>
