<?php
// backend/controllers/ScheduleController.php
require_once __DIR__ . '/ApiController.php';
require_once __DIR__ . '/../models/Schedule.php';

class ScheduleController extends ApiController {
    private $model;

    public function __construct($db) {
        parent::__construct($db);
        $this->model = new Schedule($db);
    }

    public function getFullSchedule() {
        $data = $this->model->getAll();
        $this->jsonResponse([ "status" => "success", "data" => $data ]);
    }

    public function getTodaySchedule() {
        $data = $this->model->getToday();
        
        // Find current 'Now Playing'
        $currentTime = date('H:i:s');
        $nowPlaying = null;
        
        foreach ($data as $show) {
            if ($currentTime >= $show['start_time'] && $currentTime <= $show['end_time']) {
                $nowPlaying = $show;
                break;
            }
        }
        
        $this->jsonResponse([
            "status" => "success",
            "data" => [
                "schedule" => $data,
                "now_playing" => $nowPlaying
            ]
        ]);
    }

    public function createShow() {
        $data = $this->getPostData();
        if (empty($data['title']) || empty($data['day_of_week']) || empty($data['start_time']) || empty($data['end_time'])) {
            $this->jsonResponse(["status" => "error", "message" => "Missing required fields."], 400);
        }

        $success = $this->model->create(
            $data['title'], 
            $data['rj_id'] ?? null, 
            $data['day_of_week'], 
            $data['start_time'], 
            $data['end_time'], 
            $data['description'] ?? ''
        );

        if ($success) {
            $this->jsonResponse(["status" => "success", "message" => "Show created successfully."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to create show."], 500);
        }
    }

    public function deleteShow($id) {
        if ($this->model->delete($id)) {
            $this->jsonResponse(["status" => "success", "message" => "Show deleted."]);
        } else {
            $this->jsonResponse(["status" => "error", "message" => "Failed to delete show."], 500);
        }
    }
}
?>
