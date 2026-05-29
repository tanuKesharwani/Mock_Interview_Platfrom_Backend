package com.platform.mockInterview.crud;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.platform.mockInterview.domain.Question;

public interface QuestionCrud extends JpaRepository<Question, UUID> {

}