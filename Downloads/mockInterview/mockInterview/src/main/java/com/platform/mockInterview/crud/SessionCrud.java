package com.platform.mockInterview.crud;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.platform.mockInterview.domain.Session;

public interface SessionCrud extends JpaRepository<Session, UUID>{

}
