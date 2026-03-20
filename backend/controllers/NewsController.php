<?php
// backend/controllers/NewsController.php
require_once __DIR__ . '/ApiController.php';
require_once __DIR__ . '/../models/News.php';

class NewsController extends ApiController {
    private $model;

    public function __construct($db) {
        parent::__construct($db);
        $this->model = new News($db);
    }

    public function getNewsList() {
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $offset = ($page - 1) * $limit;

        $data = $this->model->getAllPublished($limit, $offset);
        
        if ($data) {
            $this->jsonResponse([
                "status" => "success",
                "data" => $data,
                "meta" => [
                    "page" => $page,
                    "limit" => $limit
                ]
            ]);
        } else {
            $this->jsonResponse([ "status" => "success", "data" => [] ]); // Empty array instead of 404 for empty pages
        }
    }

    private function processImageUpload() {
        if (!isset($_FILES['image_file']) || $_FILES['image_file']['error'] !== UPLOAD_ERR_OK) {
            return null;
        }

        $uploadDir = __DIR__ . '/../uploads/images/news/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $file = $_FILES['image_file'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

        if (!in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
            $this->jsonResponse(["status" => "error", "message" => "Invalid image format."], 400);
        }

        $filename = uniqid('news_') . '.' . $extension;
        $destination = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $destination)) {
            return 'http://localhost:8000/uploads/images/news/' . $filename;
        }
        return null;
    }

    public function createNews() {
        header("Access-Control-Allow-Origin: *");
        $data = strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false ? $this->getPostData() : $_POST;

        if (empty($data['title']) || empty($data['content'])) {
            $this->jsonResponse(["status" => "error", "message" => "Title and content are required."], 400);
        }

        $imageUrl = $this->processImageUpload() ?? ($data['image_url'] ?? '');

        // Generate slug from title
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $data['title'])));

        $success = $this->model->create(
            $data['title'],
            $slug,
            $data['content'],
            $imageUrl,
            1 // Mocked admin author_id for now
        );

        if ($success) {
            $this->jsonResponse(["status" => "success", "message" => "News article published!"]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to publish news."], 500);
        }
    }

    public function updateNews($id) {
        header("Access-Control-Allow-Origin: *");
        $data = strpos($_SERVER["CONTENT_TYPE"] ?? '', "application/json") !== false ? $this->getPostData() : $_POST;

        if (empty($data['title']) || empty($data['content'])) {
            $this->jsonResponse(["status" => "error", "message" => "Title and content are required."], 400);
        }

        $imageUrl = $this->processImageUpload() ?? ($data['image_url'] ?? '');

        // Generate slug from title
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $data['title'])));

        // If no explicit image update, retain previous image
        if (empty($imageUrl)) {
            $stmt = $this->db->prepare("SELECT image_url FROM news_blogs WHERE id = :id");
            $stmt->execute([':id' => $id]);
            $news = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($news) $imageUrl = $news['image_url'];
        }

        $success = $this->model->update(
            $id,
            $data['title'],
            $slug,
            $data['content'],
            $imageUrl
        );

        if ($success) {
            $this->jsonResponse(["status" => "success", "message" => "News article updated!"]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to update news."], 500);
        }
    }

    public function deleteNews($id) {
        if ($this->model->delete($id)) {
            $this->jsonResponse(["status" => "success", "message" => "News deleted."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to delete news."], 500);
        }
    }
}
?>
