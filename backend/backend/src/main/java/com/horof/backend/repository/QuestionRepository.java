package com.horof.backend.repository;

import com.horof.backend.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {

    // Find all questions by category (used by /category/{cat} and HostController)
    List<Question> findByCategory(String category);

    // Prevent duplicate seeding
    boolean existsByQuestionText(String questionText);

    // Get a random question by category + letter (MySQL-compatible)
    @Query(value = "SELECT * FROM questions WHERE category = :category AND letter = :letter ORDER BY RAND() LIMIT 1", nativeQuery = true)
    Question getRandomQuestion(@Param("category") String category, @Param("letter") String letter);

    // Get distinct category names for Admin Panel dropdown
    @Query("SELECT DISTINCT q.category FROM Question q ORDER BY q.category")
    List<String> findDistinctCategories();
}