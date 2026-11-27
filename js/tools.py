import re

def remove_html_css_js_comments(content: str) -> str:
    # 1. 移除 HTML 注释 <!-- ... -->
    content = re.sub(r'<!--[\s\S]*?-->', '', content)
    # 2. 移除 CSS / JS 多行注释 /* ... */
    content = re.sub(r'/\*[\s\S]*?\*/', '', content)
    # 3. 移除 JS 单行注释 //（避开 http:// https:// 这种链接）
    content = re.sub(r'(?<!:)//.*?$', '', content, flags=re.MULTILINE)
    # 4. 移除制表符、换行、回车
    content = content.replace('\t', '')
    content = content.replace('\n', '')
    content = content.replace('\r', '')
    return content

def process_html_file(input_path: str, output_path: str):
    with open(input_path, 'r', encoding='utf-8') as f:
        raw = f.read()
    cleaned = remove_html_css_js_comments(raw)
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(cleaned)
    print(f"处理完成！输出文件：{output_path}")

if __name__ == "__main__":
    # ========= 修改这里的文件路径 =========
    INPUT_FILE = "knowledge-base.js"
    OUTPUT_FILE = "knowledge-base.js"
    # ======================================
    process_html_file(INPUT_FILE, OUTPUT_FILE)
