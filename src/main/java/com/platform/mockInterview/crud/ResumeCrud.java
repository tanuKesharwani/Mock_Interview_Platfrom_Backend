package com.platform.mockInterview.crud;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.platform.mockInterview.domain.Resume;

@Repository
public interface ResumeCrud extends JpaRepository<Resume, UUID> {

	Resume findByUserId(String userId);

}
