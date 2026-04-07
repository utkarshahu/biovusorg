package com.biovus.biovus.Repository;

import com.biovus.biovus.Entity.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepo extends JpaRepository <ProductEntity,Long > {

}
