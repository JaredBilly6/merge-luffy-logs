# AI Coding Assistant Instructions for Luffy Log Merger

## Project Overview
This is a Node.js utility for merging Kubernetes log files from multiple pods into consolidated daily files. The tool processes JSON-formatted logs from Luffy service deployments and combines them chronologically.

## Architecture & Data Flow

### Directory Structure
```
logs/
├── {date-dir}/                    # e.g., "20250916-impress", "log-analyaer-20250911"
│   ├── {date}_{host}_{deployment}-{pod-hash}.log-{objectId}  # Individual log files
│   └── {YYYY-MM-DD}-all.txt       # Merged output file
```

### Log Format
Input files contain JSON records with Kubernetes metadata:
```json
{
  "date": "2025-09-16T12:08:27.406002Z",
  "controller_type": "deployment",
  "controller_name": "impress",
  "log": "2025-09-16T20:08:27.368593033+08:00 stdout F [log content]",
  "kubernetes": {
    "container_name": "nattach-2",
    "pod_name": "impress-74474997d7-6fhrl",
    "namespace_name": "yupoo-fd3",
    "host": "k8s-5-18"
  }
}
```

## Key Patterns & Conventions

### File Processing Rules
- **Directory naming**: Extract dates using regex `/(\d{8})/` from directory names
- **File filtering**: Exclude `.zip` files and existing `*-all.txt` merged files
- **Sorting**: Always sort files alphabetically before merging for consistent order
- **Output naming**: `{YYYY-MM-DD}-all.txt` format

### Error Handling
- Use try-catch blocks for file operations
- Log errors with descriptive messages
- Continue processing other files if one fails
- Show processing statistics (file count, sizes)

### Code Organization
- Single main script with modular functions
- Synchronous file operations for reliability
- Stream-based writing for memory efficiency with large files
- Export main function for potential library usage

## Development Workflow

### Running the Merger
```bash
node index.js
```

### Adding New Features
- Follow existing function structure with clear JSDoc comments
- Add input validation for new parameters
- Include error handling and logging
- Update statistics reporting if relevant

### Testing Approach
- Test with sample log directories before production use
- Verify merged files contain expected content and ordering
- Check file size calculations and statistics display

## Common Tasks

### Modifying File Filters
When changing which files to include/exclude:
1. Update the filtering logic in `processSubdirectory()`
2. Test with various file naming patterns
3. Ensure merged output format remains consistent

### Adding Date Format Support
When supporting new directory naming patterns:
1. Update the date extraction regex in `processSubdirectory()`
2. Add format validation
3. Test with existing and new directory formats

### Performance Optimization
For large log volumes:
- Consider async file operations if processing becomes bottleneck
- Add progress indicators for long-running merges
- Implement file size limits or chunked processing

## File Size Handling
- Use `fs.createWriteStream()` for efficient large file handling
- Calculate and display input/output file sizes
- Format sizes in human-readable units (B, KB, MB, GB)

## Dependencies
- **Node.js built-ins only**: `fs`, `path` - no external dependencies required
- **Platform**: Cross-platform (macOS, Linux, Windows)

## Deployment Notes
- Run in environment with access to `logs/` directory
- Ensure sufficient disk space for merged files
- Consider log rotation if merged files become very large