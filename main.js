/**
 * main.js — Shared Utilities
 * Richfield Connect · Web Technology 511
 *
 * Handles: navigation, hamburger menu, nav hover animations, scroll reveals.
 * All JavaScript is in external files — no inline scripts permitted.
 */

$(document).ready(function () {

  /* ── Hamburger toggle ── */
  $('#hamburger').on('click', function () {
    $('#navLinks').toggleClass('open');
    /* Animate hamburger icon */
    $(this).toggleClass('active');
  });

  /* ── Navigation hover animation (jQuery) ── */
  $('.nav-links a').not('.nav-cta').on('mouseenter', function () {
    $(this).stop(true, true).css('letter-spacing', '0.04em');
  }).on('mouseleave', function () {
    $(this).stop(true, true).css('letter-spacing', '');
  });

  /* ── Scroll-reveal for fade-in-up elements ── */
  function checkReveal() {
    var windowBottom = $(window).scrollTop() + $(window).height();
    $('.fade-in-up').each(function () {
      if (!$(this).hasClass('revealed') && $(this).offset().top < windowBottom - 60) {
        $(this).addClass('revealed').css({
          opacity: 1,
          transform: 'translateY(0)',
          transition: 'opacity 0.6s ease, transform 0.6s ease'
        });
      }
    });
  }
  $(window).on('scroll', checkReveal);
  checkReveal();

  /* ── Close mobile nav on link click ── */
  $('#navLinks a').on('click', function () {
    $('#navLinks').removeClass('open');
  });

});
