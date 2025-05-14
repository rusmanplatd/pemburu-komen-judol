package utils

import (
	"context"
	"log"
	"regexp"
	"strings"
	"unicode"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
)

// Pre-compile regexp patterns to avoid runtime compilation
var (
	leetPattern    = regexp.MustCompile(`[0-9]+[a-zA-Z]+[0-9]+|[a-zA-Z]+[0-9]+[a-zA-Z]+`)
	invisibleChars = regexp.MustCompile(`[\x{200B}-\x{200F}\x{2060}-\x{2064}]`)
	mathAlpha      = regexp.MustCompile(`[\x{1D400}-\x{1D7FF}]`)
	enclosed       = regexp.MustCompile(`[\x{2460}-\x{24FF}\x{3200}-\x{32FF}]`)
	fullwidth      = regexp.MustCompile(`[\x{FF00}-\x{FFEF}]`)
)

// SpamReasons contains the detailed reasons why a comment was marked as spam
type SpamReasons struct {
	IsSpam             bool
	IsStylizedText     bool
	IsObfuscatedText   bool
	IsBlacklistedWords bool
	IsSimilar          bool
}

// SpamDetector handles spam detection for comments
type SpamDetector struct {
	blacklistedWordRepo *repository.BlacklistedWordRepository
	commentRepo         *repository.CommentRepository
	blacklistedWords    []string
	lastUpdateTime      int64
}

// NewSpamDetector creates a new spam detector
func NewSpamDetector(blacklistedWordRepo *repository.BlacklistedWordRepository, commentRepo *repository.CommentRepository) *SpamDetector {
	return &SpamDetector{
		blacklistedWordRepo: blacklistedWordRepo,
		commentRepo:         commentRepo,
	}
}

// IsSpam checks if a comment is spam
func (d *SpamDetector) IsSpam(ctx context.Context, commentText string, commentID int) bool {
	reasons, _ := d.DetectSpam(ctx, commentText, commentID)
	return reasons.IsSpam
}

// DetectSpam checks if a comment is spam and returns the detailed reasons
func (d *SpamDetector) DetectSpam(ctx context.Context, commentText string, commentID int) (SpamReasons, bool) {
	reasons := SpamReasons{}

	// Skip empty comments
	if strings.TrimSpace(commentText) == "" {
		return reasons, false
	}

	// Check for unicode stylized letters (fancy text)
	if d.containsStylizedText(commentText) {
		log.Printf("Spam detected: comment contains stylized text")
		reasons.IsStylizedText = true
		// reasons.IsSpam = true
	}

	// Check for visually obfuscated text
	if d.containsObfuscatedText(commentText) {
		log.Printf("Spam detected: comment contains obfuscated text")
		reasons.IsObfuscatedText = true
		// reasons.IsSpam = true
	}

	// Check for blacklisted words
	if d.containsBlacklistedWords(ctx, commentText) {
		log.Printf("Spam detected: comment contains blacklisted words")
		reasons.IsBlacklistedWords = true
		// reasons.IsSpam = false
	}

	// Check for similar comments (only if we have a valid comment ID and repository)
	if commentID > 0 && d.commentRepo != nil {
		const similarityThreshold = 10
		isSimilar, err := d.CheckCommentSimilarity(ctx, commentText, commentID, similarityThreshold)
		if err != nil {
			log.Printf("Error checking comment similarity: %v", err)
		} else if isSimilar {
			log.Printf("Spam detected: comment is similar to many others")
			reasons.IsSimilar = true
			// reasons.IsSpam = true
		}
	}

	return reasons, reasons.IsSpam
}

// CheckCommentSimilarity determines if a comment is similar to more than the specified threshold of other comments
func (d *SpamDetector) CheckCommentSimilarity(ctx context.Context, commentText string, commentID int, threshold int) (bool, error) {
	if d.commentRepo == nil {
		return false, nil
	}

	// Skip empty comments
	if strings.TrimSpace(commentText) == "" {
		return false, nil
	}

	// Count similar comments
	similarCount, err := d.commentRepo.FindSimilarComments(ctx, commentText, commentID)
	if err != nil {
		return false, err
	}

	isSimilar := similarCount >= threshold
	if isSimilar {
		log.Printf("Comment similarity check: found %d similar comments (threshold: %d)", similarCount, threshold)
	}

	return isSimilar, nil
}

// UpdateCommentSimilarity checks and updates the similarity status of a comment
func (d *SpamDetector) UpdateCommentSimilarity(ctx context.Context, commentText string, commentID int) error {
	if d.commentRepo == nil {
		return nil
	}

	// Use a default threshold of 10
	const similarityThreshold = 10

	isSimilar, err := d.CheckCommentSimilarity(ctx, commentText, commentID, similarityThreshold)
	if err != nil {
		return err
	}

	// Update the comment's is_similar flag
	return d.commentRepo.UpdateIsSimilar(ctx, commentID, isSimilar)
}

// containsStylizedText checks if text contains unicode stylized letters
func (d *SpamDetector) containsStylizedText(text string) bool {
	// Use pre-compiled regexp patterns
	return mathAlpha.MatchString(text) || enclosed.MatchString(text) || fullwidth.MatchString(text)
}

// ExtractStylizedText extracts all stylized text from a string
func (d *SpamDetector) ExtractStylizedText(text string) []string {
	var stylizedTexts []string

	// Split text into words
	words := strings.Fields(text)

	for _, word := range words {
		// Check if word contains any stylized characters
		if mathAlpha.MatchString(word) || enclosed.MatchString(word) || fullwidth.MatchString(word) {
			stylizedTexts = append(stylizedTexts, word)
		}
	}

	// If we couldn't extract any words but there are stylized characters,
	// fall back to character-by-character extraction
	if len(stylizedTexts) == 0 {
		// Extract math alphanumeric symbols
		mathAlphaMatches := mathAlpha.FindAllString(text, -1)
		stylizedTexts = append(stylizedTexts, mathAlphaMatches...)

		// Extract enclosed alphanumerics
		enclosedMatches := enclosed.FindAllString(text, -1)
		stylizedTexts = append(stylizedTexts, enclosedMatches...)

		// Extract fullwidth forms
		fullwidthMatches := fullwidth.FindAllString(text, -1)
		stylizedTexts = append(stylizedTexts, fullwidthMatches...)
	}

	// Process stylized texts to split any that contain commas
	var result []string
	for _, text := range stylizedTexts {
		if strings.Contains(text, ",") {
			// Split by comma and add each part
			parts := strings.Split(text, ",")
			for _, part := range parts {
				if trimmed := strings.TrimSpace(part); trimmed != "" {
					result = append(result, trimmed)
				}
			}
		} else {
			result = append(result, text)
		}
	}

	return result
}

// AddStylizedTextToBlacklist adds stylized text to the blacklisted words table
func (d *SpamDetector) AddStylizedTextToBlacklist(ctx context.Context, text string, createdBy string) error {
	if d.blacklistedWordRepo == nil {
		return nil
	}

	stylizedTexts := d.ExtractStylizedText(text)
	if len(stylizedTexts) == 0 {
		return nil
	}

	for _, stylizedText := range stylizedTexts {
		word := &models.BlacklistedWord{
			Word:        stylizedText,
			Description: "Automatically added stylized text",
			CreatedBy:   createdBy,
		}

		_, err := d.blacklistedWordRepo.Create(ctx, word)
		if err != nil {
			return err
		}
	}

	word := &models.BlacklistedWord{
		Word:        strings.Join(stylizedTexts, ""),
		Description: "Automatically added stylized text",
		CreatedBy:   createdBy,
	}

	_, err := d.blacklistedWordRepo.Create(ctx, word)
	if err != nil {
		return err
	}

	return nil
}

// containsObfuscatedText checks if text is obfuscated
func (d *SpamDetector) containsObfuscatedText(text string) bool {
	// Check if the text contains excessive symbols that might be used for obfuscation
	symbolCount := 0
	letterCount := 0

	for _, char := range text {
		if unicode.IsLetter(char) {
			letterCount++
		} else if unicode.IsSymbol(char) || unicode.IsPunct(char) {
			symbolCount++
		}
	}

	// If more than 30% of the content is symbols and punctuation (excluding whitespace),
	// consider it as potentially obfuscated
	totalChars := symbolCount + letterCount
	if totalChars > 0 && float64(symbolCount)/float64(totalChars) > 0.3 {
		return true
	}

	// Check for "leetspeak" or character substitution
	if leetPattern.MatchString(text) {
		// Count matches to avoid false positives on legitimate numbers
		matches := leetPattern.FindAllString(text, -1)
		if len(matches) >= 3 {
			return true
		}
	}

	// Check for zero-width spaces or other invisible characters used for obfuscation
	if invisibleChars.MatchString(text) {
		return true
	}

	// Check for excessive repetition of characters (5 or more of the same character)
	if hasExcessiveRepetition(text, 5) {
		return true
	}

	return false
}

// hasExcessiveRepetition checks if the text contains a character repeated consecutively minCount or more times
func hasExcessiveRepetition(text string, minCount int) bool {
	if len(text) < minCount {
		return false
	}

	runes := []rune(text)
	count := 1
	prev := runes[0]

	for i := 1; i < len(runes); i++ {
		if runes[i] == prev {
			count++
			if count >= minCount {
				return true
			}
		} else {
			count = 1
			prev = runes[i]
		}
	}

	return false
}

// refreshBlacklistedWords refreshes the list of blacklisted words from the database
func (d *SpamDetector) refreshBlacklistedWords(ctx context.Context) {
	if d.blacklistedWordRepo == nil {
		return
	}

	words, err := d.blacklistedWordRepo.GetAllWords(ctx)
	if err != nil {
		log.Printf("Error refreshing blacklisted words: %v", err)
		return
	}

	d.blacklistedWords = words
}

// containsBlacklistedWords checks if text contains any blacklisted words
func (d *SpamDetector) containsBlacklistedWords(ctx context.Context, text string) bool {
	// Refresh the blacklisted words if needed
	d.refreshBlacklistedWords(ctx)

	// Normalize the text for better matching
	normalizedText := strings.ToLower(text)

	for _, word := range d.blacklistedWords {
		if strings.Contains(normalizedText, strings.ToLower(word)) {
			return true
		}
	}

	return false
}
