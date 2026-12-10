---
# Mr. Green Jekyll Theme (https://github.com/MrGreensWorkshop/MrGreen-JekyllTheme)
# Copyright (c) 2022 Mr. Green's Workshop https://www.MrGreensWorkshop.com
# Licensed under MIT

layout: default
# main page (index.html)
---
{%- include multi_lng/get-pages-by-lng.liquid pages = site.posts -%}

{%- if page.img %}
  {%- if site.data.conf.others.home.header_img_with_img_tag == true -%}
    {%- capture home_img_tag -%} <img src="{{ page.img }}" alt=""/> {%- endcapture -%}
    {%- capture home_img_background_style -%} style="height: unset;" {%- endcapture -%}
  {% else %}
    {%- capture home_img_background_style -%} style="background-image:url('{{ page.img }}');" {%- endcapture -%}
  {%- endif -%}
{%- endif -%}

<div class="multipurpose-container home-heading-container">
  <div class="home-heading" {{ home_img_background_style }}>
    {{ home_img_tag }}
    <div class="home-heading-message">
      {{ site.data.owner[lng].home.top_header_line1
        | replace: site.data.conf.main.brand_replace, site.data.owner[lng].brand
        | replace: site.data.conf.main.greetings_replace, site.data.lang[lng].constants.greetings
        | replace: site.data.conf.main.welcome_replace, site.data.lang[lng].constants.welcome }}
      {%- if site.data.owner[lng].home.top_header_line2 %}
        <br>
        {{ site.data.owner[lng].home.top_header_line2
          | replace: site.data.conf.main.brand_replace, site.data.owner[lng].brand
          | replace: site.data.conf.main.greetings_replace, site.data.lang[lng].constants.greetings
          | replace: site.data.conf.main.welcome_replace, site.data.lang[lng].constants.welcome }}
      {% endif -%}
    </div>
  </div>
  <div class="home-intro-text markdown-style">
    {{ content }}
  </div>
</div>

{%- if lng_pages.size > 0 %}
<div class="multipurpose-container skill-graph-container">
  <div id="skill-graph"></div>
  <div class="skill-graph-legend">
    <span style="color:#7c6cf2">&#9679; Posts</span>
    <span style="color:#3fb68b">&#9679; Certifications</span>
    <span style="color:#e8a33d">&#9679; Techniques</span>
    <span class="skill-graph-hint">hover to explore &nbsp;·&nbsp; click to open</span>
  </div>
  <div class="new-posts-more">
    {%- include multi_lng/get-page-by-layout.liquid layout = 'archives' -%}
    <a href="{{ site.baseurl }}{{ layout_page_obj.url }}">{{ site.data.lang[lng].home.new_posts_show_more_button }}</a>
  </div>
</div>

<script>
var SKILL_GRAPH_DATA = {
  posts: [
    {%- assign _first = true -%}
    {%- assign _cur_year = 'now' | date: '%Y' -%}
    {%- for _p in site.posts -%}
      {%- assign _p_year = _p.date | date: '%Y' -%}
      {%- if _p.tags.size > 3 and _p_year == _cur_year -%}
        {%- unless _first %},{%- endunless -%}
        {%- assign _first = false -%}
        {"title":{{ _p.title | jsonify }},"url":{{ _p.url | prepend: site.baseurl | jsonify }},"tags":{{ _p.tags | jsonify }}}
      {%- endif -%}
    {%- endfor %}
  ],
  certs: [
    {"id":"gpen","label":"GPEN","skills":["ntlm","smb-enum","password-reuse","hydra","linux","windows","active-directory"]},
    {"id":"oswa","label":"OSWA","skills":["sqli","lfi","rfi","php","header-bypass","credential-exposure","default-creds","wordpress"]}
  ]
};
</script>
<script src="https://d3js.org/d3.v7.min.js"></script>
<script src="{{ site.baseurl }}/assets/js/skill-graph.js"></script>
{% endif -%}
