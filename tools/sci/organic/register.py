"""新しい描き方に移した植物を、素材の登録に反映する。使い方: python3 register.py id1 id2 ..."""
import sys, re
R = "/home/claude/research-daily/"
ids = sys.argv[1:]
def add(path, pat, fmt):
    s = open(R + path).read(); m = re.search(pat, s); items = set(re.findall(r'"([^"]+)"', m.group(1)))
    items |= set(ids); s = s.replace(m.group(0), fmt.format(", ".join(f'"{x}"' for x in sorted(items)))); open(R + path, "w").write(s)
add("tools/sci/eligo/plants.py", r'ORGANIC = \{([^}]*)\}', 'ORGANIC = {{{}}}')
add("tools/sci/catalog.py", r'KEEP_COLOR = \{([^}]*)\}', 'KEEP_COLOR = {{{}}}')
s = open(R + "tools/sci/build_assets.py").read(); m = re.search(r'for k in \(([^)]*)\)\}', s)
items = set(re.findall(r'"([^"]+)"', m.group(1))) | set(ids)
s = s.replace(m.group(0), 'for k in ({})}}'.format(", ".join(f'"{x}"' for x in sorted(items)))); open(R + "tools/sci/build_assets.py", "w").write(s)
# 塗り替えの指定は外す（色は描くときに決めている）
s = open(R + "tools/sci/catalog.py").read(); a = s.index("RECOLOR = {"); b = s.index("\n}", a)
body = s[a:b]
for k in ids: body = re.sub(r'\s*"%s": \{[^}]*\},?' % re.escape(k), "", body)
open(R + "tools/sci/catalog.py", "w").write(s[:a] + body + s[b:])
print("登録:", ids)
