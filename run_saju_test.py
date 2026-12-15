import subprocess
import json
import html

res = subprocess.run(
    ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '--headless', '--dump-dom', 'file:///d:/2023014113/saju_test_suite.html'],
    capture_output=True,
    text=True,
    encoding='utf-8'
)

output = res.stdout
start_tag = '<div id="testResults">'
end_tag = '</div>'
start = output.find(start_tag)
if start != -1:
    start += len(start_tag)
    end = output.find(end_tag, start)
    raw = html.unescape(output[start:end])
    try:
        data = json.loads(raw)
        all_passed = True
        for item in data:
            status = 'PASS' if item['passed'] else 'FAIL'
            if not item['passed']:
                all_passed = False
            print(f"[{status}] {item['title']}: {item['detail']}")
        print("\n=> RESULT:", "ALL TESTS PASSED!" if all_passed else "SOME TESTS FAILED!")
    except Exception as e:
        print("JSON parse error:", e)
        print("Raw content:", raw[:500])
else:
    print("Tag not found in dump")
