/**
 * 言語切り替え（details.lang-switch）の補助。
 * 開閉そのものはHTMLの標準動作で、ここでは「閉じる」動きだけを足す。
 */
(function () {
  'use strict';

  function openMenus() {
    return document.querySelectorAll('.lang-switch[open]');
  }

  // 外側のタップ・クリックで閉じる（iOSでも確実に届く pointerdown を使う）
  document.addEventListener('pointerdown', function (e) {
    openMenus().forEach(function (menu) {
      if (!menu.contains(e.target)) menu.open = false;
    });
  });

  // Tabで外へ出たら閉じる
  document.addEventListener('focusin', function (e) {
    openMenus().forEach(function (menu) {
      if (!menu.contains(e.target)) menu.open = false;
    });
  });

  // Escで閉じ、ボタンへ戻す
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    openMenus().forEach(function (menu) {
      var hadFocus = menu.contains(document.activeElement);
      menu.open = false;
      if (hadFocus) menu.querySelector('summary').focus();
    });
  });

  // 「戻る」で復元されたページは閉じた状態から始める
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) openMenus().forEach(function (menu) { menu.open = false; });
  });
})();
