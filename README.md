# Aquarium Size Visualization

[Open the visualizer](https://iylmwysst.github.io/aquarium-scale-visualizer/) · [ภาษาไทย](https://iylmwysst.github.io/aquarium-scale-visualizer/th/) · [English](https://iylmwysst.github.io/aquarium-scale-visualizer/en/)

Compare a fish tank and its stand to your height. Enter your height, choose a tank size or enter custom dimensions, and see front and side views drawn to the same scale. Switch between inches and centimeters, open the blueprint fullscreen, or save it as a PNG.

**จำลองขนาดตู้ปลาเทียบสัดส่วนจริง** กรอกส่วนสูงแล้วเลือกขนาดตู้กับความสูงขาตั้งเพื่อดูภาพเทียบด้านหน้าและด้านข้าง เลือกหน่วยนิ้วหรือเซนติเมตรและบันทึก PNG ได้

![Blueprint comparing a fish tank and stand with a standing person](assets/blueprint-preview.png)

## Use locally

Open [index.html](index.html) in a browser. Tailwind CSS and the fonts load from CDNs. The home page starts in Thai when the browser reports the `Asia/Bangkok` time zone and in English for other time zones. TH and EN switch the interface language.

## Publish on GitHub Pages

1. Create a public GitHub repository, for example `aquarium-scale-visualizer`, and push the project to `main`.
2. In **Settings → Pages**, choose **GitHub Actions** as the source. Run **Deploy GitHub Pages** from the Actions tab or push to `main`.
3. Open the URL shown by the deployment. The published site has a home page with automatic language selection, a Thai page at `th/`, an English page at `en/`, and `sitemap.xml`. The workflow uses the Pages site URL for canonical links, language alternates, and Open Graph images.

Preview the generated files locally with Node.js 22 or later:

```sh
node scripts/build-pages.mjs http://localhost:8000/
python -m http.server 8000 --directory dist
```

## Search visibility

After deployment, inspect the Thai and English URLs and submit `sitemap.xml` in Google Search Console. Both pages include a short guide and a worked example in HTML. Verify crawl access at the root of the publishing domain. With a GitHub Pages project site, a repository path such as `/aquarium-scale-visualizer/` shares the domain-level `robots.txt`. ChatGPT Search uses the `OAI-SearchBot` crawler rules.

Created by **Pipat Khambun**.
