# API Console Troubleshooting Guide

## Common Issues and Solutions

### Issue 1: "Select a template first" Error

**Problem**: When trying to send a request in guided mode, you get an error "Select a template first".

**Solution**:
1. Click on a template in the Templates panel on the left
2. The template should highlight in green
3. Try sending again

**Root Cause**: No template is selected. The guided mode requires a template to build the request payload.

---

### Issue 2: "Set destination URL" Error

**Problem**: When sending a push template (Zone Occupancy, Detection Result, etc.), you get "Set destination URL for this push template".

**Solution**:
1. Enter a destination URL in the "Destination URL" field
2. Make sure it starts with `https://` or `http://`
3. Try sending again

**Root Cause**: Push templates require a destination URL. GET templates (GET Status, GET Cameras) don't need this.

---

### Issue 3: JSON Validation Error

**Problem**: You see a red warning "⚠ Unexpected token..." when editing the request body.

**Solution**:
1. Check your JSON syntax
2. Make sure all strings are quoted with double quotes
3. Make sure all commas are in the right places
4. Use the "Beautify" button to auto-format
5. Copy valid JSON from a JSON validator tool

**Root Cause**: Invalid JSON syntax. The validator catches errors as you type.

---

### Issue 4: Request Timeout

**Problem**: The request takes a very long time or never completes.

**Solution**:
1. Check your internet connection
2. Verify the destination URL is correct
3. Check if the server is responding (try in browser)
4. Try a simpler request first
5. Check browser console for network errors (F12)

**Root Cause**: Network issue, unreachable server, or very slow response.

---

### Issue 5: "Network Error" Response

**Problem**: You get a "Network Error" response with no status code.

**Solution**:
1. Check your internet connection
2. Verify the URL is correct
3. Check if CORS is enabled on the destination server
4. Try with a different URL
5. Check browser console for detailed error (F12)

**Root Cause**: Network connectivity issue or CORS policy blocking the request.

---

### Issue 6: Presets Not Saving

**Problem**: You save a preset, but it disappears when you refresh the page.

**Solution**:
1. Check if localStorage is enabled in your browser
2. Check if you have enough storage space
3. Try clearing browser cache and trying again
4. Check browser console for errors (F12)

**Root Cause**: localStorage is disabled or full. Presets are stored in browser storage.

---

### Issue 7: Site Routing Not Working

**Problem**: When using site-based routing, requests aren't going to the right destinations.

**Solution**:
1. Make sure you've configured routes in "Site Routing Configuration"
2. Verify each site has a destination URL or preset
3. Check that the site IDs match your data
4. Try with "Single Destination" mode first to test
5. Check dispatch stats to see which sites were sent

**Root Cause**: Routes not configured or site IDs don't match.

---

### Issue 8: Scheduler Not Running

**Problem**: You click "Start Scheduler" but nothing happens.

**Solution**:
1. Make sure a template is selected
2. Make sure destination URL is set
3. Check the interval is set (30s, 1m, 5m, 15m)
4. Look for "Scheduler running..." indicator
5. Check browser console for errors (F12)

**Root Cause**: Missing required configuration or JavaScript error.

---

### Issue 9: History Not Showing

**Problem**: The History panel is empty or not visible.

**Solution**:
1. Make sure you've sent at least one request
2. Click the "Templates" button to toggle the sidebar
3. History appears on the right side after sending requests
4. History is limited to last 30 requests
5. Click "Clear" to reset history

**Root Cause**: No requests sent yet or history was cleared.

---

### Issue 10: Mobile Layout Issues

**Problem**: On mobile, the interface looks broken or overlapping.

**Solution**:
1. Rotate your device to landscape for better layout
2. Use browser zoom to adjust size (Ctrl/Cmd + +/-)
3. Try a different mobile browser
4. Clear browser cache
5. Check if you're using a very old device

**Root Cause**: Mobile viewport too small or browser compatibility issue.

---

## Performance Issues

### Slow Response Display

**Problem**: Large responses take a long time to display.

**Solution**:
1. Switch to "Raw" tab instead of "Pretty" for large responses
2. Reduce the amount of data in your request
3. Use filters or pagination on the server side
4. Close other browser tabs to free up memory

**Root Cause**: Large JSON responses take time to parse and highlight.

---

### High Memory Usage

**Problem**: Browser uses a lot of memory when using API Console.

**Solution**:
1. Clear history (click "Clear" in History panel)
2. Close other browser tabs
3. Refresh the page
4. Reduce the number of presets and routes
5. Use a different browser

**Root Cause**: Large history or many presets stored in memory.

---

## Authentication Issues

### Bearer Token Not Working

**Problem**: Requests with Bearer token fail with 401 Unauthorized.

**Solution**:
1. Verify the token is correct (copy from source)
2. Check if the token has expired
3. Make sure "Bearer Token" is selected in Auth dropdown
4. Check if the server expects a different auth format
5. Try without auth first to verify the URL works

**Root Cause**: Invalid, expired, or incorrectly formatted token.

---

### API Key Not Working

**Problem**: Requests with API Key fail with 401 Unauthorized.

**Solution**:
1. Verify the API key is correct
2. Check if the API key has the right permissions
3. Make sure "API Key" is selected in Auth dropdown
4. Verify the server expects `X-API-Key` header
5. Check server documentation for correct header name

**Root Cause**: Invalid API key or wrong header name.

---

## Data Issues

### Scope Not Filtering Correctly

**Problem**: When you select "By Site" or "By Camera", the data doesn't filter.

**Solution**:
1. Make sure you've selected a site/camera from the dropdown
2. Verify the site/camera has data
3. Try "Entire Project" scope first
4. Refresh live data (click refresh button)
5. Check if cameras/zones are loaded

**Root Cause**: No selection made or no data for that scope.

---

### "Only Online Cameras" Not Working

**Problem**: When you enable "Only Online Cameras", all cameras are still included.

**Solution**:
1. Make sure the checkbox is checked
2. Verify your cameras have status data
3. Try sending a request to see the actual payload
4. Check if camera status is "ONLINE" in live data
5. Refresh live data

**Root Cause**: No cameras with ONLINE status or status data not loaded.

---

## Export/Import Issues

### Can't Import Configuration

**Problem**: When you paste JSON config, you get "Invalid JSON config" error.

**Solution**:
1. Make sure the JSON is valid (use JSON validator)
2. Copy the entire JSON including outer braces
3. Make sure you're using the right format (exported from API Console)
4. Check for special characters that might be escaped
5. Try exporting a config first to see the format

**Root Cause**: Invalid JSON format or wrong structure.

---

### Configuration Lost After Refresh

**Problem**: Your presets and routes disappear after refreshing the page.

**Solution**:
1. Check if localStorage is enabled
2. Check browser storage quota
3. Try exporting config before refresh
4. Use "Load file" to import previously exported config
5. Check browser console for storage errors

**Root Cause**: localStorage disabled or full, or browser cleared data.

---

## Browser Compatibility

### Not Working in Older Browser

**Problem**: API Console doesn't work or looks broken in older browser.

**Solution**:
1. Update your browser to the latest version
2. Try a different browser (Chrome, Firefox, Safari, Edge)
3. Check if JavaScript is enabled
4. Clear browser cache and cookies
5. Disable browser extensions

**Root Cause**: Browser doesn't support modern JavaScript features.

---

## Getting Help

### Debug Information to Collect

When reporting an issue, collect:

1. **Browser info**: Name, version, OS
2. **Error message**: Exact text of error
3. **Steps to reproduce**: How to trigger the issue
4. **Expected behavior**: What should happen
5. **Actual behavior**: What actually happens
6. **Console errors**: Open F12, check Console tab
7. **Network errors**: Open F12, check Network tab
8. **Screenshots**: Visual evidence of the issue

### Where to Report Issues

1. Check this troubleshooting guide first
2. Check browser console for errors (F12)
3. Try clearing cache and refreshing
4. Try a different browser
5. Report to development team with debug info

---

## Tips for Success

### Best Practices

1. **Start simple**: Test with simple requests first
2. **Use templates**: Templates are pre-configured and tested
3. **Save presets**: Save frequently used destinations
4. **Test once first**: Use "Test Once Now" before scheduling
5. **Monitor stats**: Check dispatch stats to verify requests
6. **Export config**: Regularly export your configuration
7. **Check history**: Review history to debug issues

### Common Mistakes

1. ❌ Forgetting to set destination URL
2. ❌ Using invalid JSON in body
3. ❌ Forgetting to select a template
4. ❌ Using wrong authentication type
5. ❌ Not checking if server is responding
6. ❌ Assuming all requests succeeded without checking stats
7. ❌ Not saving presets before closing browser

### Pro Tips

1. ✅ Use Ctrl+Enter to quickly send from URL bar
2. ✅ Copy as cURL to test in terminal
3. ✅ Use "Beautify" to format JSON
4. ✅ Check "Only Online Cameras" to reduce payload
5. ✅ Use site-based routing for multi-site deployments
6. ✅ Export config regularly for backup
7. ✅ Use templates as starting point for custom requests
