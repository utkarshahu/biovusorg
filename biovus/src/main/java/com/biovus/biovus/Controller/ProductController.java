package com.biovus.biovus.Controller;

import java.io.IOException;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.biovus.biovus.Dto.ProductDTO;
import com.biovus.biovus.Entity.ProductEntity;
import com.biovus.biovus.Services.ProductService;

import org.springframework.beans.BeanUtils;



@RestController
@RequestMapping("/product")
public class ProductController {
    @Autowired
    private ProductService productService;
    
    @PostMapping("/create")
    public ResponseEntity<ProductDTO> createProduct(
            @ModelAttribute ProductEntity product) throws IOException {
        ProductEntity savedProduct = productService.createProduct(product);
        ProductDTO productDTO = new ProductDTO();
        BeanUtils.copyProperties(savedProduct, productDTO);
        return ResponseEntity.ok(productDTO);
    }


    @GetMapping("/all")
    public List<ProductEntity> getAllProducts(){
        return productService.getAllProducts();
    }


    @GetMapping("/{id}")
    public ProductEntity getProductById(@PathVariable Long id){
        return productService.getProductsById(id);
    }

    @PutMapping("/update/{id}")
    public ProductEntity updateProduct(@PathVariable Long id, @RequestBody ProductEntity productEntity){
        productService.updateProduct(id, productEntity);
        return productService.getProductsById(id);
    }
    
    @DeleteMapping("/delete/{id}")
    public String deleteProduct(@PathVariable Long id){
        return productService.deleteProduct(id);
    }


    





}
