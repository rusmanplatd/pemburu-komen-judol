package services

import (
	"testing"
)

func TestParseISO8601Duration(t *testing.T) {
	tests := []struct {
		input    string
		expected int
		hasError bool
	}{
		{"PT1M30S", 90, false},
		{"PT1H", 3600, false},
		{"PT1H30M", 5400, false},
		{"PT30S", 30, false},
		{"", 0, true},
	}

	for _, test := range tests {
		result, err := parseISO8601Duration(test.input)

		if test.hasError && err == nil {
			t.Errorf("Expected error for input %s, but got none", test.input)
		}

		if !test.hasError && err != nil {
			t.Errorf("Unexpected error for input %s: %v", test.input, err)
		}

		if !test.hasError && result != test.expected {
			t.Errorf("For input %s, expected %d but got %d", test.input, test.expected, result)
		}
	}
}

func TestContainsShortTag(t *testing.T) {
	tests := []struct {
		input    string
		expected bool
	}{
		{"#shorts Testing", true},
		{"This is a #short video", true},
		{"#Shorts at the beginning", true},
		{"No tag here", false},
		{"#shortcake is not a short", false},
	}

	for _, test := range tests {
		result := containsShortTag(test.input)
		if result != test.expected {
			t.Errorf("For input %s, expected %v but got %v", test.input, test.expected, result)
		}
	}
}
