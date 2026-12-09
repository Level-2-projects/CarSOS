package com.carsos.carsos.repository;

import com.carsos.carsos.model.Center;
import com.carsos.carsos.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CenterRepository extends JpaRepository<Center, Integer> {
    Optional<Center> findByUser(User user);
}