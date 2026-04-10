package main

import (
	"context"
	"encoding/base64"
	"fmt"
	"os"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}

// SaveImage opens a native file dialog to save the base64 encoded image
func (a *App) SaveImage(base64Data string, defaultFilename string) (string, error) {
	// Prompt the user for a save location using the native OS dialog
	filepath, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title:           "Save Processed Image",
		DefaultFilename: defaultFilename,
		Filters: []runtime.FileFilter{
			{
				DisplayName: "PNG Images (*.png)",
				Pattern:     "*.png",
			},
		},
	})

	if err != nil {
		return "", fmt.Errorf("failed to open dialog: %w", err)
	}

	// If the user cancels the dialog, filepath will be empty
	if filepath == "" {
		return "", nil // Not an error, the user just backed out
	}

	// Decode the base64 string
	// The frontend passes the raw base64 string (without the data:image/png;base64, prefix)
	imgBuffer, err := base64.StdEncoding.DecodeString(base64Data)
	if err != nil {
		return "", fmt.Errorf("failed to decode image data: %w", err)
	}

	// Write the file to the chosen absolute path
	err = os.WriteFile(filepath, imgBuffer, 0666)
	if err != nil {
		return "", fmt.Errorf("failed to save file: %w", err)
	}

	return filepath, nil
}