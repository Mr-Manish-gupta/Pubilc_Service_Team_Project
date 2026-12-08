package Server.com.controller;

import Server.com.entity.Category;
import Server.com.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Get all categories
    @GetMapping
    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }

    // Add a new category
    @PostMapping
    public ResponseEntity<?> addCategory(@RequestBody Category category) {

        if (category.getCategoryName() == null ||
                category.getCategoryName().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Category name is required"));
        }

        String categoryName = category.getCategoryName().trim();

        if (categoryRepository.existsByCategoryNameIgnoreCase(categoryName)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Category already exists"));
        }

        category.setCategoryName(categoryName);

        Category savedCategory = categoryRepository.save(category);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedCategory);
    }
}