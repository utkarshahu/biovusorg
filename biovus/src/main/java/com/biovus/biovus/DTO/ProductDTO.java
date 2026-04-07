package com.biovus.biovus.Dto;


import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;



import com.biovus.biovus.Entity.CategoryTag;


import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {

     private Long id;
    private String productName;
    private String description;
    private String model;
    private String category;
    private Set<CategoryTag> categoryTag;
    private String imageFilePath;

    
}
