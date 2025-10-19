#COVID-19 scatter plot linkage visualization

This project reads' full_data. csv '(OWID/JHU data) and draws two scatter plots on the' latest date for each country ':
-Left image: Total Cases vs Total Deaths (cumulative)
-Right image: New Cases vs New Deaths (newly added)

function
-Hover display prompt box: country/region, X/Y value, and mortality rate (CFR=total deaths/total cases)
-Dual image linkage: hover over any image and highlight the corresponding country in the other image
-Logarithmic axis (better handling of long tail)

file structure
-` index. html ` webpage entrance
-Main. js Visualization Logic (D3 v7)
-Styles. css Styles
-Full_data. csv data file (please keep it in the same directory as HTML)
-REPORT. md Report and screenshot placeholder

Running mode (Windows PowerShell)
1) Suggest using a local static server to open (to avoid browser blocking local CSV reading):

```powershell
#Method A: Python 3 has built-in http.server (if Python is already installed on the system)
python -m http.server 8000 ;  Start-Process  http://localhost:8000/index.html

#Method B: Node.js http server (if the system already has Node.js installed and http server has been globally installed)
http-server -p 8000 -c-1 . ;  Start-Process  http://localhost:8000/index.html
```

2) After the browser opens the page, the top will display "Data Date" as the maximum date in each country's latest records.

Attention
-The code will exclude aggregation regions (World, continents, EU, International) and only retain national level records.
-If the CSV structure field name matches the description:` date, location, new_cases, new_deaths, total_cases, total_deaths, weekly_cases, weekly_deaths, bi_weekly_cases, biweekly_deaths`， It can be run directly.
-If the CSV date format is not ISO (YYYY-MM-DD), please ensure that it can be correctly parsed by the browser 'Date'; Otherwise, custom parsing logic needs to be defined in ` main. js `.



# COVID-19 散点图联动可视化

该项目读取 `full_data.csv`（OWID/JHU 数据），在“每个国家的最新日期”上绘制两张散点图：
- 左图：Total Cases vs Total Deaths（累计）
- 右图：New Cases vs New Deaths（新增）

功能
- 悬停显示提示框：国家/地区、X/Y 值和病死率（CFR=total_deaths/total_cases）
- 双图联动：在任一图悬停，另一图对应国家高亮
- 对数坐标轴（更好处理长尾）

文件结构
- `index.html` 网页入口
- `main.js` 可视化逻辑（D3 v7）
- `styles.css` 样式
- `full_data.csv` 数据文件（请保持与 HTML 同目录）
- `REPORT.md` 报告与截图占位

运行方式（Windows PowerShell）
1) 建议使用本地静态服务器打开（避免浏览器阻止本地 CSV 读取）：

```powershell
# 方式 A：Python 3 内置 http.server（若系统已装 Python）
python -m http.server 8000 ; Start-Process http://localhost:8000/index.html

# 方式 B：Node.js http-server（若系统已装 Node.js，且全局安装过 http-server）
http-server -p 8000 -c-1 . ; Start-Process http://localhost:8000/index.html
```

2) 浏览器打开页面后，顶部会显示“数据日期”为各国家各自最新记录中的最大日期。

注意
- 代码会排除聚合地区（World、各大洲、EU、International）仅保留国家级记录。
- 如果 CSV 结构字段名与说明一致：`date, location, new_cases, new_deaths, total_cases, total_deaths, weekly_cases, weekly_deaths, bi_weekly_cases, biweekly_deaths`，即可直接运行。
- 若 CSV 日期格式非 ISO（YYYY-MM-DD），请确保能被浏览器 `Date` 正确解析；否则需在 `main.js` 中自定义解析逻辑。
