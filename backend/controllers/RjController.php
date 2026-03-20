<?php
// backend/controllers/RjController.php
require_once __DIR__ . '/ApiController.php';
require_once __DIR__ . '/../models/Rj.php';

class RjController extends ApiController {
    private $model;

    public function __construct($db) {
        parent::__construct($db);
        $this->model = new Rj($db);
    }

    public function getRjs() {
        $data = $this->model->getAll();
        $this->jsonResponse([
            "status" => "success",
            "data" => $data
        ]);
    }

    private function processImageUpload() {
        if (!isset($_FILES['image_file']) || $_FILES['image_file']['error'] !== UPLOAD_ERR_OK) {
            return null;
        }

        $uploadDir = __DIR__ . '/../uploads/images/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $file = $_FILES['image_file'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

        if (!in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
            $this->jsonResponse(["status" => "error", "message" => "Invalid image format."], 400);
        }

        $filename = uniqid('rj_') . '.' . $extension;
        $destination = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $destination)) {
            return 'http://localhost:8000/uploads/images/' . $filename;
        }
        return null;
    }

    public function createRj() {
        header("Access-Control-Allow-Origin: *");
        $data = strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false ? $this->getPostData() : $_POST;

        if (empty($data['name'])) {
            $this->jsonResponse(["status" => "error", "message" => "Name is required."], 400);
        }

        $imageUrl = $this->processImageUpload() ?? ($data['image_url'] ?? '');

        $social = [];
        if (!empty($data['insta'])) $social['insta'] = $data['insta'];
        if (!empty($data['fb'])) $social['fb'] = $data['fb'];
        if (!empty($data['twitter'])) $social['twitter'] = $data['twitter'];

        $success = $this->model->create(
            $data['name'], 
            $data['bio'] ?? '', 
            $imageUrl, 
            $social
        );

        if ($success) {
            $this->jsonResponse(["status" => "success", "message" => "RJ created successfully."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to create RJ."], 500);
        }
    }

    public function updateRj($id) {
        header("Access-Control-Allow-Origin: *");
        $data = strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false ? $this->getPostData() : $_POST;

        if (empty($data['name'])) {
            $this->jsonResponse(["status" => "error", "message" => "Name is required."], 400);
        }

        $imageUrl = $this->processImageUpload() ?? ($data['image_url'] ?? '');

        // If the old image URL isn't explicitly changed via upload or input, let's keep the old one
        if (empty($imageUrl)) {
            $stmt = $this->db->prepare("SELECT image_url FROM rjs WHERE id = :id");
            $stmt->execute([':id' => $id]);
            $rj = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($rj) $imageUrl = $rj['image_url'];
        }

        $social = [];
        if (!empty($data['insta'])) $social['insta'] = $data['insta'];
        if (!empty($data['fb'])) $social['fb'] = $data['fb'];
        if (!empty($data['twitter'])) $social['twitter'] = $data['twitter'];

        $success = $this->model->update(
            $id,
            $data['name'], 
            $data['bio'] ?? '', 
            $imageUrl, 
            $social
        );

        if ($success) {
            $this->jsonResponse(["status" => "success", "message" => "RJ updated successfully."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to update RJ."], 500);
        }
    }

    public function deleteRj($id) {
        if ($this->model->delete($id)) {
            $this->jsonResponse(["status" => "success", "message" => "RJ deleted."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to delete RJ."], 500);
        }
    }
}
?>
