package com.carbontrack.repository;
import com.carbontrack.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AdminArticleRepository extends JpaRepository<Admin, Long> {}
