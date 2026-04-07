package com.biovus.biovus.Services;

import com.biovus.biovus.Entity.ProductEntity;
import com.biovus.biovus.Repository.ProductRepo;

import java.io.IOException;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


@Service
public class ProductService {

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private FileStorageService fileStorageService;

    public ProductEntity createProduct(ProductEntity product) throws IOException {

        // 1 Save the uploaded image
        if (product.getImageFile() != null && !product.getImageFile().isEmpty()) {
            String savedFileName = fileStorageService.saveFile(product.getImageFile());
            product.setImageFilePath(savedFileName); // store in DB
        }

        // 2 Save the product in DB
        return productRepo.save(product);
    }

    // get all products
    public List<ProductEntity> getAllProducts(){
        return productRepo.findAll();
    }

    // update product
    public ProductEntity updateProduct(Long id, ProductEntity productEntity){
        ProductEntity existingProduct = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        if(existingProduct == null){
            throw new RuntimeException("Product not found with id: " + id);
        }

        existingProduct.setProductName(productEntity.getProductName());
        existingProduct.setDescription(productEntity.getDescription());
        existingProduct.setModel(productEntity.getModel());
        existingProduct.setCategory(productEntity.getCategory());
        existingProduct.setCategoryTag(productEntity.getCategoryTag());

        return productRepo.save(existingProduct);

    }

    //delete product
    public String deleteProduct(Long id){
        if(!productRepo.existsById(id)){
            throw new RuntimeException("Product not found with id: " + id);
        }
        productRepo.deleteById(id);
        return "Product deleted successfully";
    }

    //get all products
    public ProductEntity getProductsById(Long id){
        return productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
    }


}
