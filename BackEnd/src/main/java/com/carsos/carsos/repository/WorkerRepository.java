package com.carsos.carsos.repository;

import com.carsos.carsos.model.Center;
import com.carsos.carsos.model.User;
import com.carsos.carsos.model.Worker;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkerRepository extends JpaRepository<Worker, Integer> {
    Optional<Worker> findByUser(User user);
    List<Worker> findByCenter(Center center);
}