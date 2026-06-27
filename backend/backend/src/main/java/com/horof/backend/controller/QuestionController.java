package com.horof.backend.controller;

import com.horof.backend.model.Question;
import com.horof.backend.repository.QuestionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/questions")
@CrossOrigin(origins = "*")
public class QuestionController {

    private final QuestionRepository repository;

    public QuestionController(QuestionRepository repository) {
        this.repository = repository;
    }

    // GET all questions by category
    @GetMapping("/category/{category}")
    public List<Question> getQuestionsByCategory(@PathVariable String category) {
        return repository.findByCategory(category);
    }

    // GET a random question by category + letter
    @GetMapping("/random")
    public ResponseEntity<Question> getRandomQuestion(
            @RequestParam String category,
            @RequestParam String letter) {

        Question question = repository.getRandomQuestion(category, letter);
        if (question != null) {
            return ResponseEntity.ok(question);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // GET list of all distinct categories
    @GetMapping("/categories")
    public List<String> getCategories() {
        return repository.findDistinctCategories();
    }

    // POST — create a new question (Admin Panel)
    @PostMapping
    public ResponseEntity<Question> createQuestion(@RequestBody Question question) {
        if (question.getCategory() == null || question.getLetter() == null
                || question.getQuestionText() == null || question.getAnswer() == null) {
            return ResponseEntity.badRequest().build();
        }
        Question saved = repository.save(question);
        return ResponseEntity.ok(saved);
    }

    // PUT — update an existing question (Admin Panel)
    @PutMapping("/{id}")
    public ResponseEntity<Question> updateQuestion(
            @PathVariable Long id,
            @RequestBody Question updated) {

        Optional<Question> existing = repository.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();

        Question q = existing.get();
        if (updated.getCategory() != null) q.setCategory(updated.getCategory());
        if (updated.getLetter() != null) q.setLetter(updated.getLetter());
        if (updated.getQuestionText() != null) q.setQuestionText(updated.getQuestionText());
        if (updated.getAnswer() != null) q.setAnswer(updated.getAnswer());

        return ResponseEntity.ok(repository.save(q));
    }

    // DELETE — remove a question (Admin Panel)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}