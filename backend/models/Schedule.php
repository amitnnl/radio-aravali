<?php
// backend/models/Schedule.php

class Schedule {
    private $conn;
    private $table_name = "shows_schedule";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Get all schedule grouped by day
    public function getAll() {
        $query = "
            SELECT s.id, s.title, s.day_of_week, s.start_time, s.end_time, s.description, r.name as rj_name
            FROM " . $this->table_name . " s
            LEFT JOIN rjs r ON s.rj_id = r.id
            ORDER BY 
                FIELD(s.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
                s.start_time ASC
        ";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $results = $stmt->fetchAll();
        
        $schedule = [];
        foreach ($results as $row) {
            $day = $row['day_of_week'];
            if (!isset($schedule[$day])) {
                $schedule[$day] = [];
            }
            $schedule[$day][] = $row;
        }
        
        return $schedule;
    }

    public function getToday() {
        $today = date('l'); // 'Monday', 'Tuesday', etc.
        $query = "
            SELECT s.id, s.title, s.day_of_week, s.start_time, s.end_time, s.description, r.name as rj_name, r.image_url as rj_image
            FROM " . $this->table_name . " s
            LEFT JOIN rjs r ON s.rj_id = r.id
            WHERE s.day_of_week = :today
            ORDER BY s.start_time ASC
        ";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':today', $today);
        $stmt->execute();
        
        return $stmt->fetchAll();
    }

    public function create($title, $rj_id, $day_of_week, $start_time, $end_time, $description) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (title, rj_id, day_of_week, start_time, end_time, description) 
                  VALUES (:title, :rj_id, :day_of_week, :start_time, :end_time, :description)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':title', $title);
        $stmt->bindParam(':rj_id', $rj_id);
        $stmt->bindParam(':day_of_week', $day_of_week);
        $stmt->bindParam(':start_time', $start_time);
        $stmt->bindParam(':end_time', $end_time);
        $stmt->bindParam(':description', $description);
        
        return $stmt->execute();
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
?>
