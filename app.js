document.addEventListener('DOMContentLoaded', () => {
  const loader = document.querySelector('.page-loader');
  window.addEventListener('load', () => setTimeout(() => loader?.classList.add('hidden'), 350));
  setTimeout(() => loader?.classList.add('hidden'), 1800);

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  document.querySelectorAll('.filter-btn[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn[data-filter]').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      document.querySelectorAll('.template-card').forEach(card => {
        card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  const toggle = document.querySelector('.toggle-track');
  toggle?.addEventListener('click', () => {
    toggle.classList.toggle('yearly');
    const yearly = toggle.classList.contains('yearly');
    document.querySelectorAll('[data-monthly]').forEach(price => {
      price.textContent = yearly ? price.dataset.yearly : price.dataset.monthly;
    });
  });

  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      item.classList.toggle('open');
      question.setAttribute('aria-expanded', String(item.classList.contains('open')));
    });
  });

  document.querySelectorAll('.copy-code').forEach(button => {
    button.addEventListener('click', async () => {
      const code = button.nextElementSibling?.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied!';
        setTimeout(() => button.textContent = 'Copy', 1400);
      } catch {
        showToast('Clipboard access is unavailable.');
      }
    });
  });

  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input.checkValidity()) {
        input.reportValidity();
        return;
      }
      showToast('You are on the list — welcome to KPT!');
      form.reset();
    });
  });

  document.querySelectorAll('[data-toast]').forEach(button => {
    button.addEventListener('click', () => showToast(button.dataset.toast));
  });

  document.querySelectorAll('[data-template]').forEach(button => {
    button.addEventListener('click', () => {
      localStorage.setItem('kpt-builder-template', button.dataset.template);
      window.location.href = 'resources.html';
    });
  });

  document.querySelectorAll('[data-open-builder]').forEach(button => {
    button.addEventListener('click', () => window.location.href = 'resources.html');
  });

  document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener('click', event => event.preventDefault());
  });

  initVisualBuilder();
});

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function initVisualBuilder() {
  const canvas = document.querySelector('#website-canvas');
  if (!canvas) return;

  const storageKey = 'kpt-visual-builder-v1';
  const defaultCanvas = canvas.innerHTML;
  const titleInput = document.querySelector('#project-title');
  const pageBackground = document.querySelector('#page-background');
  const selectedName = document.querySelector('#selected-component');
  const textProperty = document.querySelector('#property-text');
  const backgroundProperty = document.querySelector('#property-background');
  const colorProperty = document.querySelector('#property-color');
  const paddingProperty = document.querySelector('#property-padding');
  const radiusProperty = document.querySelector('#property-radius');
  const linkProperty = document.querySelector('#property-link');
  let selected = canvas.querySelector('.selected');
  let history = [];
  let historyIndex = -1;

  const componentTemplates = {
    navigation: `<div class="canvas-element" data-block="navigation" draggable="true"><nav class="built-nav"><b data-editable>My Website</b><span>Home</span><span>About</span><span>Services</span><button data-editable data-link="#">Get started</button></nav></div>`,
    hero: `<div class="canvas-element" data-block="hero" draggable="true"><section class="built-hero"><small data-editable>WELCOME TO YOUR WEBSITE</small><h1 data-editable>Build something remarkable.</h1><p data-editable>Create a polished website with simple visual tools. No code required.</p><button data-editable data-link="#">Start now</button></section></div>`,
    heading: `<div class="canvas-element" data-block="heading" draggable="true"><section class="built-heading"><h2 data-editable>Write a clear heading</h2></section></div>`,
    paragraph: `<div class="canvas-element" data-block="paragraph" draggable="true"><section class="built-paragraph"><p data-editable>Add a short paragraph that explains your idea, product, or service.</p></section></div>`,
    button: `<div class="canvas-element" data-block="button" draggable="true"><section class="built-button"><button data-editable data-link="#">Learn more</button></section></div>`,
    image: `<div class="canvas-element" data-block="image" draggable="true"><section class="built-image"><div><span>▧</span><b data-editable>Add an image</b><small>Replace this placeholder with your visual</small></div></section></div>`,
    features: `<div class="canvas-element" data-block="features" draggable="true"><section class="built-features"><div><span>01</span><h3 data-editable>Fast to launch</h3><p data-editable>Go from idea to a polished page in minutes.</p></div><div><span>02</span><h3 data-editable>Easy to customize</h3><p data-editable>Change every detail without writing code.</p></div><div><span>03</span><h3 data-editable>Ready to publish</h3><p data-editable>Download your complete website with one click.</p></div></section></div>`,
    testimonial: `<div class="canvas-element" data-block="testimonial" draggable="true"><section class="built-testimonial"><span>“</span><blockquote data-editable>Our new website made the whole launch feel effortless.</blockquote><b data-editable>Alex Morgan — Product Lead</b></section></div>`,
    form: `<div class="canvas-element" data-block="form" draggable="true"><section class="built-form"><div><h2 data-editable>Start a conversation</h2><p data-editable>Tell us about your project and we will be in touch.</p></div><form><input aria-label="Name" placeholder="Your name"><input type="email" aria-label="Email" placeholder="Email address"><button type="submit" data-editable>Send message</button></form></section></div>`,
    divider: `<div class="canvas-element" data-block="divider" draggable="true"><section class="built-divider"><i></i></section></div>`,
    spacer: `<div class="canvas-element" data-block="spacer" draggable="true"><section class="built-spacer" aria-label="Spacer"></section></div>`,
    footer: `<div class="canvas-element" data-block="footer" draggable="true"><footer class="built-footer"><b data-editable>My Website</b><span data-editable>© 2026. Built with KPT.</span></footer></div>`
  };

  const templateComponents = {
    customer: ['navigation', 'hero', 'features', 'form', 'footer'],
    project: ['navigation', 'hero', 'features', 'testimonial', 'footer'],
    campaign: ['navigation', 'hero', 'features', 'testimonial', 'form', 'footer'],
    operations: ['navigation', 'hero', 'features', 'form', 'footer'],
    content: ['navigation', 'hero', 'features', 'testimonial', 'footer'],
    lead: ['navigation', 'hero', 'form', 'testimonial', 'footer']
  };

  function bindBlock(block) {
    block.addEventListener('click', event => {
      event.stopPropagation();
      selectBlock(block);
    });
    block.addEventListener('dragstart', event => {
      event.dataTransfer.setData('text/kpt-reorder', block.dataset.block);
      event.dataTransfer.setData('text/plain', block.dataset.block);
      event.dataTransfer.effectAllowed = 'move';
      block.classList.add('dragging');
    });
    block.addEventListener('dragend', () => block.classList.remove('dragging'));
  }

  function bindAll() {
    canvas.querySelectorAll('.canvas-element').forEach(bindBlock);
  }

  function selectBlock(block) {
    canvas.querySelectorAll('.canvas-element').forEach(item => item.classList.remove('selected'));
    selected = block;
    selected?.classList.add('selected');
    renderInspector();
  }

  function renderInspector() {
    if (!selected) {
      selectedName.textContent = 'No selection';
      textProperty.value = '';
      return;
    }
    const type = selected.dataset.block || 'component';
    selectedName.textContent = type.charAt(0).toUpperCase() + type.slice(1);
    const editable = selected.querySelector('[data-editable]');
    textProperty.value = editable?.textContent || '';
    backgroundProperty.value = rgbToHex(selected.style.backgroundColor || '#ffffff');
    colorProperty.value = rgbToHex(selected.style.color || '#111318');
    paddingProperty.value = parseInt(selected.style.padding || '24', 10);
    radiusProperty.value = parseInt(selected.style.borderRadius || '0', 10);
    document.querySelector('#padding-value').textContent = `${paddingProperty.value}px`;
    document.querySelector('#radius-value').textContent = `${radiusProperty.value}px`;
    const linkTarget = selected.querySelector('[data-link]');
    linkProperty.value = linkTarget?.dataset.link || '';
  }

  function rgbToHex(value) {
    if (value.startsWith('#')) return value;
    const match = value.match(/\d+/g);
    if (!match) return '#ffffff';
    return '#' + match.slice(0, 3).map(number => Number(number).toString(16).padStart(2, '0')).join('');
  }

  function commit() {
    history = history.slice(0, historyIndex + 1);
    history.push(canvas.innerHTML);
    historyIndex = history.length - 1;
    saveState();
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        html: canvas.innerHTML,
        title: titleInput.value,
        background: canvas.style.backgroundColor,
        device: document.querySelector('.canvas-viewport').className
      }));
      const status = document.querySelector('.toolbar-project small');
      if (status) {
        status.textContent = 'Saving...';
        setTimeout(() => status.textContent = 'Autosaved', 450);
      }
    } catch {
      showToast('This browser could not save the project.');
    }
  }

  function restoreState() {
    const template = localStorage.getItem('kpt-builder-template');
    if (template && templateComponents[template]) {
      canvas.innerHTML = templateComponents[template].map(type => componentTemplates[type]).join('');
      titleInput.value = `${template.charAt(0).toUpperCase() + template.slice(1)} website`;
      document.querySelector('#page-title').value = titleInput.value;
      localStorage.removeItem('kpt-builder-template');
      commit();
      return;
    }
    try {
      const state = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (state.html) {
        canvas.innerHTML = state.html;
        titleInput.value = state.title || 'Untitled website';
        canvas.style.backgroundColor = state.background || '#ffffff';
        pageBackground.value = rgbToHex(state.background || '#ffffff');
        document.querySelector('#page-title').value = titleInput.value;
        const viewport = document.querySelector('#canvas-viewport');
        if (state.device) viewport.className = state.device;
      }
    } catch {
      showToast('The saved project could not be restored.');
    }
  }

  function addComponent(type, target = null) {
    if (!componentTemplates[type]) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = componentTemplates[type];
    const block = wrapper.firstElementChild;
    canvas.insertBefore(block, target);
    bindBlock(block);
    selectBlock(block);
    commit();
  }

  document.querySelectorAll('.component-item').forEach(item => {
    item.addEventListener('click', () => addComponent(item.dataset.component));
    item.addEventListener('dragstart', event => {
      event.dataTransfer.setData('text/kpt-component', item.dataset.component);
      event.dataTransfer.effectAllowed = 'copy';
    });
  });

  canvas.addEventListener('click', event => {
    if (event.target === canvas) selectBlock(null);
  });
  canvas.addEventListener('dragover', event => {
    event.preventDefault();
    canvas.querySelectorAll('.drop-before').forEach(item => item.classList.remove('drop-before'));
    event.target.closest('.canvas-element')?.classList.add('drop-before');
  });
  canvas.addEventListener('drop', event => {
    event.preventDefault();
    canvas.querySelectorAll('.drop-before').forEach(item => item.classList.remove('drop-before'));
    const target = event.target.closest('.canvas-element');
    const component = event.dataTransfer.getData('text/kpt-component');
    const reorderType = event.dataTransfer.getData('text/kpt-reorder');
    if (component) {
      addComponent(component, target);
      return;
    }
    if (reorderType) {
      const source = [...canvas.querySelectorAll('.canvas-element')].find(item => item.dataset.block === reorderType && item.classList.contains('dragging'));
      if (source && source !== target) {
        canvas.insertBefore(source, target);
        commit();
      }
    }
  });

  textProperty.addEventListener('input', () => {
    const editable = selected?.querySelector('[data-editable]');
    if (editable) editable.textContent = textProperty.value;
    saveState();
  });
  textProperty.addEventListener('change', commit);

  function styleProperty(input, property, label) {
    input.addEventListener('input', () => {
      if (!selected) return;
      selected.style[property] = property === 'padding' || property === 'borderRadius'
        ? `${input.value}px`
        : input.value;
      if (label) document.querySelector(label).textContent = `${input.value}px`;
      saveState();
    });
    input.addEventListener('change', commit);
  }
  styleProperty(backgroundProperty, 'backgroundColor');
  styleProperty(colorProperty, 'color');
  styleProperty(paddingProperty, 'padding', '#padding-value');
  styleProperty(radiusProperty, 'borderRadius', '#radius-value');

  document.querySelectorAll('[data-align]').forEach(button => {
    button.addEventListener('click', () => {
      if (!selected) return;
      selected.style.textAlign = button.dataset.align;
      document.querySelectorAll('[data-align]').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      commit();
    });
  });

  linkProperty.addEventListener('input', () => {
    const target = selected?.querySelector('[data-link]');
    if (target) target.dataset.link = linkProperty.value;
    saveState();
  });
  linkProperty.addEventListener('change', commit);

  document.querySelector('#delete-block').addEventListener('click', () => {
    if (!selected) return;
    selected.remove();
    selected = canvas.querySelector('.canvas-element');
    selectBlock(selected);
    commit();
  });
  document.querySelector('#duplicate-block').addEventListener('click', () => {
    if (!selected) return;
    const clone = selected.cloneNode(true);
    clone.classList.remove('selected');
    selected.after(clone);
    bindBlock(clone);
    selectBlock(clone);
    commit();
  });
  document.querySelector('#move-up').addEventListener('click', () => {
    if (!selected?.previousElementSibling) return;
    selected.before(selected.previousElementSibling);
    commit();
  });
  document.querySelector('#move-down').addEventListener('click', () => {
    if (!selected?.nextElementSibling) return;
    selected.after(selected.nextElementSibling);
    commit();
  });

  document.querySelector('#undo-button').addEventListener('click', () => {
    if (historyIndex <= 0) return;
    historyIndex--;
    canvas.innerHTML = history[historyIndex];
    bindAll();
    selectBlock(canvas.querySelector('.canvas-element'));
    saveState();
  });
  document.querySelector('#redo-button').addEventListener('click', () => {
    if (historyIndex >= history.length - 1) return;
    historyIndex++;
    canvas.innerHTML = history[historyIndex];
    bindAll();
    selectBlock(canvas.querySelector('.canvas-element'));
    saveState();
  });

  document.querySelector('#save-builder').addEventListener('click', () => {
    saveState();
    showToast('Website saved in this browser.');
  });
  document.querySelector('#reset-builder').addEventListener('click', () => {
    if (!confirm('Reset the website and remove the saved project?')) return;
    localStorage.removeItem(storageKey);
    canvas.innerHTML = defaultCanvas;
    titleInput.value = 'Untitled website';
    canvas.style.backgroundColor = '#ffffff';
    pageBackground.value = '#ffffff';
    bindAll();
    selectBlock(canvas.querySelector('.canvas-element'));
    history = [canvas.innerHTML];
    historyIndex = 0;
    showToast('Website reset.');
  });

  document.querySelectorAll('[data-device]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-device]').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const viewport = document.querySelector('#canvas-viewport');
      viewport.classList.toggle('mobile', button.dataset.device === 'mobile');
      viewport.classList.toggle('desktop', button.dataset.device === 'desktop');
      saveState();
    });
  });

  document.querySelectorAll('[data-inspector-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-inspector-tab]').forEach(item => item.classList.remove('active'));
      document.querySelectorAll('[data-inspector-panel]').forEach(item => item.hidden = true);
      tab.classList.add('active');
      document.querySelector(`[data-inspector-panel="${tab.dataset.inspectorTab}"]`).hidden = false;
    });
  });

  document.querySelector('#component-search').addEventListener('input', event => {
    const term = event.target.value.toLowerCase();
    document.querySelectorAll('.component-item').forEach(item => {
      item.hidden = !item.textContent.toLowerCase().includes(term);
    });
  });

  titleInput.addEventListener('input', saveState);
  pageBackground.addEventListener('input', () => {
    canvas.style.backgroundColor = pageBackground.value;
    saveState();
  });
  document.querySelector('#page-title').addEventListener('input', event => {
    titleInput.value = event.target.value;
    saveState();
  });

  function buildExportHtml() {
    const clone = canvas.cloneNode(true);
    clone.querySelectorAll('.canvas-element').forEach(block => {
      block.removeAttribute('draggable');
      block.classList.remove('selected', 'dragging', 'drop-before');
      block.removeAttribute('data-block');
    });
    clone.querySelectorAll('[data-editable]').forEach(item => item.removeAttribute('data-editable'));
    clone.querySelectorAll('[data-link]').forEach(item => {
      const anchor = document.createElement('a');
      anchor.href = item.dataset.link || '#';
      anchor.textContent = item.textContent;
      anchor.className = item.className;
      anchor.style.cssText = item.style.cssText;
      item.replaceWith(anchor);
    });
    clone.querySelectorAll('[contenteditable]').forEach(item => item.removeAttribute('contenteditable'));
    clone.removeAttribute('id');
    clone.removeAttribute('aria-label');
    const title = titleInput.value || 'My Website';
    const script = `document.querySelectorAll('.built-form form').forEach(form=>{form.addEventListener('submit',event=>{event.preventDefault();const button=form.querySelector('button');button.textContent='Message sent';form.reset();});});`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${exportCss()}</style></head><body><main class="website-canvas" style="background:${canvas.style.backgroundColor || '#fff'}">${clone.innerHTML}</main><script>${script}</script></body></html>`;
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }

  function exportCss() {
    return `*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;color:#111318}.website-canvas{min-height:100vh;background:#fff}.canvas-element{width:100%}.built-nav{display:flex;align-items:center;gap:28px;padding:22px 6vw;background:#fff}.built-nav b{margin-right:auto;font-size:20px}.built-nav span{font-size:13px}.built-nav button,.built-nav a,.built-hero button,.built-hero a,.built-form button{padding:12px 22px;border:0;border-radius:99px;color:#fff;background:#6425f4;font-weight:700;text-decoration:none}.built-hero{padding:100px 8vw;text-align:center;background:#f4efff}.built-hero small{color:#6425f4;font-weight:800;letter-spacing:1px}.built-hero h1{max-width:900px;margin:20px auto;font-size:clamp(45px,7vw,88px);line-height:1}.built-hero p{max-width:670px;margin:0 auto 28px;color:#626671;font-size:18px}.built-heading,.built-paragraph{padding:60px 8vw}.built-heading h2{margin:0;font-size:42px}.built-paragraph p{max-width:780px;margin:0;font-size:18px;line-height:1.7}.built-button{text-align:center;padding:50px 8vw}.built-button button,.built-button a{display:inline-block;padding:13px 24px;border:0;border-radius:99px;color:#fff;background:#6425f4;font-weight:700;text-decoration:none}.built-image{padding:45px 8vw}.built-image>div{display:grid;place-items:center;min-height:300px;border-radius:16px;color:#6425f4;background:#eee8ff}.built-image span{font-size:50px}.built-image b,.built-image small{display:block}.built-features{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:70px 8vw}.built-features>div{padding:30px;border:1px solid #e3e0e8;border-radius:14px}.built-features>div>span{color:#6425f4;font-weight:800}.built-features h3{margin:18px 0 8px}.built-features p{color:#666d77;line-height:1.6}.built-testimonial{padding:80px 8vw;text-align:center;background:#1d2533;color:#fff}.built-testimonial>span{font-size:70px;color:#9e73ff}.built-testimonial blockquote{max-width:850px;margin:0 auto 20px;font-size:28px;line-height:1.45}.built-form{display:grid;grid-template-columns:1fr 1fr;gap:50px;padding:75px 8vw;background:#f7f5fb}.built-form h2{margin:0 0 12px;font-size:38px}.built-form p{color:#666d77}.built-form form{display:grid;gap:12px}.built-form input{padding:13px;border:1px solid #ddd9e4;border-radius:8px}.built-divider{padding:20px 8vw}.built-divider i{display:block;height:1px;background:#dedbe5}.built-spacer{height:80px}.built-footer{display:flex;justify-content:space-between;padding:35px 6vw;color:#fff;background:#1d2533}`;
  }

  document.querySelector('#preview-builder').addEventListener('click', () => {
    const dialog = document.querySelector('#preview-dialog');
    document.querySelector('#preview-frame').srcdoc = buildExportHtml();
    dialog.showModal();
  });
  document.querySelector('#close-preview').addEventListener('click', () => document.querySelector('#preview-dialog').close());

  document.querySelector('#export-builder').addEventListener('click', () => {
    const blob = new Blob([buildExportHtml()], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(titleInput.value || 'kpt-website').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Website HTML downloaded.');
  });

  restoreState();
  bindAll();
  history = [canvas.innerHTML];
  historyIndex = 0;
  selectBlock(canvas.querySelector('.canvas-element'));
}
