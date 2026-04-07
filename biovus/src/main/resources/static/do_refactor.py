import re
import os

filepath = r"c:\Users\goyal\OneDrive\Desktop\biovus animated\index.html"
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Extract CSS
style_match = re.search(r'<style>(.*?)</style>', content, re.DOTALL)
if style_match:
    css_content = style_match.group(1).strip()
    
    # Replace colors in CSS
    replacements_css = {
        'rgba(74, 222, 128, 0.03)': 'rgba(59, 130, 246, 0.03)', # green glass to blue
        'rgba(74, 222, 128, 0.08)': 'rgba(59, 130, 246, 0.08)', # border
        'rgba(245, 158, 11, 0.4)': 'rgba(37, 99, 235, 0.4)',    # amber
        'rgba(245, 158, 11, 0.08)': 'rgba(37, 99, 235, 0.08)',
        'rgba(245, 158, 11, 0.5)': 'rgba(37, 99, 235, 0.5)',
        'rgba(245, 158, 11, 0.2)': 'rgba(37, 99, 235, 0.2)',
        'rgba(245, 158, 11, 0.1)': 'rgba(37, 99, 235, 0.1)',
        'rgba(245, 158, 11, 0.25)': 'rgba(37, 99, 235, 0.25)',
        'rgba(245, 158, 11, 0.06)': 'rgba(37, 99, 235, 0.06)',
        '#4ade8066': '#3b82f666',
        '#4ade80aa': '#3b82f6aa'
    }
    for old, new in replacements_css.items():
        css_content = css_content.replace(old, new)
else:
    css_content = ""

# Extract JS
script_match = re.search(r'<script type="module">(.*?)</script>', content, re.DOTALL)
if script_match:
    js_content = script_match.group(1).strip()
    
    # Replace hue and palette
    js_content = js_content.replace('let hue = 120;', 'let hue = 215;')
    js_content = js_content.replace(
        "['#4ade80', '#86efac', '#a3e635', '#bbf7d0', '#fde68a', '#6ee7b7']", 
        "['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#1d4ed8']"
    )
    
    # Update stage label
    js_content = js_content.replace("'Laboratory Beaker'", "'Benzene Ring'")
    
    # Update colors logic
    old_setcolors = """        function setColors(stage) {
            const c1 = new THREE.Color();
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                if (stage === 0) {
                    // Forest spore cloud: deep greens + soft gold
                    const variant = Math.random();
                    if (variant < 0.6) c1.setHSL(0.33 + Math.random() * 0.08, 0.7, 0.35 + Math.random() * 0.25);
                    else if (variant < 0.85) c1.setHSL(0.12 + Math.random() * 0.05, 0.6, 0.45 + Math.random() * 0.2);
                    else c1.setHSL(0.38 + Math.random() * 0.04, 0.5, 0.55);
                } else if (stage === 1) {
                    // Helix: two-strand — emerald + lime
                    c1.setHSL(i % 2 === 0 ? 0.36 : 0.28, 0.9, 0.55 + Math.random() * 0.1);
                } else if (stage === 2) {
                    // Beaker: moss green body + amber bubbles
                    const isBubble = i % 7 === 0;
                    c1.setHSL(isBubble ? 0.11 : 0.34, 0.85, isBubble ? 0.6 : 0.45);
                } else {
                    // Earth: ocean teal + rich forest green landmasses
                    const isLand = Math.random() < 0.38;
                    const isMountain = isLand && Math.random() < 0.18;
                    if (isMountain) c1.setHSL(0.08, 0.3, 0.55);
                    else if (isLand) c1.setHSL(0.32 + Math.random() * 0.06, 0.75, 0.35 + Math.random() * 0.18);
                    else c1.setHSL(0.53 + Math.random() * 0.06, 0.7, 0.42 + Math.random() * 0.15);
                }
                colors[i * 3] = c1.r;
                colors[i * 3 + 1] = c1.g;
                colors[i * 3 + 2] = c1.b;
            }
            colorAttr.needsUpdate = true;
        }"""
        
    new_setcolors = """        function setColors(stage) {
            const c1 = new THREE.Color();
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                if (stage === 0) {
                    // Blue ambient cloud
                    const variant = Math.random();
                    if (variant < 0.6) c1.setHSL(0.58 + Math.random() * 0.08, 0.7, 0.35 + Math.random() * 0.25);
                    else if (variant < 0.85) c1.setHSL(0.52 + Math.random() * 0.05, 0.6, 0.45 + Math.random() * 0.2);
                    else c1.setHSL(0.62 + Math.random() * 0.04, 0.5, 0.55);
                } else if (stage === 1) {
                    // Helix: two-strand — deep blue + cyan
                    c1.setHSL(i % 2 === 0 ? 0.61 : 0.52, 0.9, 0.55 + Math.random() * 0.1);
                } else if (stage === 2) {
                    // Benzene Ring: mostly blue / cyan
                    const isRing = i % 5 === 0;
                    c1.setHSL(isRing ? 0.54 : 0.62, 0.85, isRing ? 0.6 : 0.45);
                } else {
                    // Earth: ocean depths to azure
                    const isLand = Math.random() < 0.38;
                    const isMountain = isLand && Math.random() < 0.18;
                    if (isMountain) c1.setHSL(0.60, 0.3, 0.55);
                    else if (isLand) c1.setHSL(0.55 + Math.random() * 0.06, 0.75, 0.35 + Math.random() * 0.18);
                    else c1.setHSL(0.65 + Math.random() * 0.06, 0.7, 0.42 + Math.random() * 0.15);
                }
                colors[i * 3] = c1.r;
                colors[i * 3 + 1] = c1.g;
                colors[i * 3 + 2] = c1.b;
            }
            colorAttr.needsUpdate = true;
        }"""
        
    js_content = js_content.replace(old_setcolors, new_setcolors)

    # REPLACE BEAKER LOGIC WITH BENZENE LOGIC
    old_beaker = """        // Stage C — beaker shape
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const frac = i / PARTICLE_COUNT;
            const angle = Math.random() * Math.PI * 2;
            let x, y, z;
            if (frac < 0.65) {
                // Body of beaker (cylinder)
                const h = frac / 0.65;
                const rBeaker = 1.1 + h * 0.25;
                const noise = (Math.random() - 0.5) * 0.08;
                if (Math.random() < 0.85) {
                    // Surface
                    x = Math.cos(angle) * rBeaker + noise;
                    y = h * 3.0 - 1.6;
                    z = Math.sin(angle) * rBeaker + noise;
                } else {
                    // Internal bubbles
                    const rb = Math.random() * rBeaker * 0.85;
                    x = Math.cos(angle) * rb;
                    y = h * 3.0 - 1.6;
                    z = Math.sin(angle) * rb;
                }
            } else if (frac < 0.82) {
                // Bottom disc
                const rb = Math.random() * 1.15;
                x = Math.cos(angle) * rb;
                y = -1.6;
                z = Math.sin(angle) * rb;
            } else {
                // Spout rim at top
                const rRim = 0.85 + Math.random() * 0.1;
                x = Math.cos(angle) * rRim;
                y = 1.5 + Math.random() * 0.15;
                z = Math.sin(angle) * rRim;
            }
            posC[i * 3] = x; posC[i * 3 + 1] = y; posC[i * 3 + 2] = z;
        }"""

    new_benzene = """        // Stage C — benzene ring (hexagon shape)
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const frac = i / PARTICLE_COUNT;
            let x, y, z;
            if (frac < 0.75) {
                // Hexagon perimeter / frame
                // Group particles into 6 segments
                const seg = Math.floor(Math.random() * 6);
                const t = Math.random();
                const angle1 = seg * Math.PI / 3;
                const angle2 = (seg + 1) * Math.PI / 3;
                const r = 2.0;
                const x1 = Math.cos(angle1) * r;
                const z1 = Math.sin(angle1) * r;
                const x2 = Math.cos(angle2) * r;
                const z2 = Math.sin(angle2) * r;
                
                // Interpolate along the edge
                x = x1 + t * (x2 - x1);
                y = (Math.random() - 0.5) * 0.5; // slight vertical thickness
                z = z1 + t * (z2 - z1);
                
                // Add tiny offset for organic look
                x += (Math.random() - 0.5) * 0.15;
                z += (Math.random() - 0.5) * 0.15;
            } else {
                // Inner ring for aromaticity (delocalized ring)
                const angle = Math.random() * Math.PI * 2;
                const r = 1.3 + (Math.random() - 0.5) * 0.2;
                x = Math.cos(angle) * r;
                y = (Math.random() - 0.5) * 0.3;
                z = Math.sin(angle) * r;
            }
            
            // Reorient the benzene ring to face the camera a bit better
            const tilt = Math.PI * 0.15;
            const y_temp = y * Math.cos(tilt) - z * Math.sin(tilt);
            const z_temp = y * Math.sin(tilt) + z * Math.cos(tilt);
            y = y_temp;
            z = z_temp;
            
            posC[i * 3] = x; posC[i * 3 + 1] = y; posC[i * 3 + 2] = z;
        }"""

    js_content = js_content.replace(old_beaker, new_benzene)
else:
    js_content = ""

# Process HTML
if style_match and script_match:
    html_content = content.replace(style_match.group(0), '<link rel="stylesheet" href="style.css">')
    html_content = html_content.replace(script_match.group(0), '<script type="module" src="main.js"></script>')

    # Replace hardcoded strokes in HTML (the amber SVG)
    html_content = html_content.replace('stroke="#4ade80"', 'stroke="#3b82f6"')

    # Write files
    with open(os.path.join(os.path.dirname(filepath), 'style.css'), 'w', encoding='utf-8') as f:
        f.write(css_content)

    with open(os.path.join(os.path.dirname(filepath), 'main.js'), 'w', encoding='utf-8') as f:
        f.write(js_content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print("Refactor complete.")
else:
    print("Error: Could not find <style> or <script> tags.")
