package com.biovus.biovus.Repository;

import com.biovus.biovus.Entity.ClientEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepo extends JpaRepository<ClientEntity,Long > {
    
}
