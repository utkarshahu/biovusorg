package com.biovus.biovus.Entity;

import java.util.Set;

import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String productName;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;
    private String model;
    private String category;

    // Store enum tags as comma-separated string in same table
    @ElementCollection(targetClass = CategoryTag.class)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "product_tags", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "tag")
    private Set<CategoryTag> categoryTag; // still restricted to enum values

    @Transient
    @JsonIgnore
    private MultipartFile imageFile; // used for receiving uploaded file only

    private String imageFilePath; // saved filename or relative path
}