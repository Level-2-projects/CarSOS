package com.carsos.carsos.repository;

import com.carsos.carsos.model.AssistanceRequest;
import com.carsos.carsos.model.Center;
import com.carsos.carsos.model.Worker;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssistanceRequestRepository extends JpaRepository<AssistanceRequest, Integer> {
    List<AssistanceRequest> findByCenterOrderByCreatedAtDesc(Center center);
    List<AssistanceRequest> findByAssignedWorkerOrderByCreatedAtDesc(Worker worker);
}