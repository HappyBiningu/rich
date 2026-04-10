/**
 * signup.js — Registration Form Logic
 * Richfield Connect · Web Technology 511
 * 
 * Features:
 * - Real-time field validation as user types
 * - Inline error messages (no alert boxes)
 * - Visual error indicators (red border on invalid fields)
 * - Live profile preview panel (jQuery powered)
 * - localStorage persistence on successful submission
 * - Redirect to profile page after registration
 */

$(document).ready(function () {

  /* ── Utility: validate email format ── */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ── Utility: show/hide field error ── */
  function showError(fieldId, errId) {
    $('#' + fieldId).addClass('is-invalid').removeClass('is-valid');
    $('#' + errId).addClass('show');
  }

  function clearError(fieldId, errId) {
    $('#' + fieldId).removeClass('is-invalid').addClass('is-valid');
    $('#' + errId).removeClass('show');
  }

  /* ── Individual field validators ── */
  function validateFullName() {
    var val = $('#fullName').val().trim();
    if (val.length < 2) { showError('fullName', 'err-fullName'); return false; }
    clearError('fullName', 'err-fullName');
    return true;
  }
  function validateStudentNum() {
    var val = $('#studentNum').val().trim();
    if (!/^\d+$/.test(val) || val.length < 4) { showError('studentNum', 'err-studentNum'); return false; }
    clearError('studentNum', 'err-studentNum');
    return true;
  }
  function validateCampus() {
    if ($('#campus').val() === '') { showError('campus', 'err-campus'); return false; }
    clearError('campus', 'err-campus');
    return true;
  }
  function validateEmail() {
    if (!isValidEmail($('#email').val().trim())) { showError('email', 'err-email'); return false; }
    clearError('email', 'err-email');
    return true;
  }
  function validateInterests() {
    if ($('#interests').val().trim().length < 2) { showError('interests', 'err-interests'); return false; }
    clearError('interests', 'err-interests');
    return true;
  }
  function validateBio() {
    if ($('#bio').val().trim().length < 10) { showError('bio', 'err-bio'); return false; }
    clearError('bio', 'err-bio');
    return true;
  }
  function validatePassword() {
    if ($('#password').val().length < 8) { showError('password', 'err-password'); return false; }
    clearError('password', 'err-password');
    return true;
  }
  function validateConfirmPassword() {
    if ($('#confirmPassword').val() !== $('#password').val() || $('#confirmPassword').val() === '') {
      showError('confirmPassword', 'err-confirmPassword'); return false;
    }
    clearError('confirmPassword', 'err-confirmPassword');
    return true;
  }

  /* ── Real-time validation listeners ── */
  $('#fullName').on('input', function () { validateFullName(); updatePreview(); });
  $('#studentNum').on('input', validateStudentNum);
  $('#campus').on('change', function () { validateCampus(); updatePreview(); });
  $('#email').on('input', validateEmail);
  $('#interests').on('input', function () { validateInterests(); updatePreview(); });
  $('#bio').on('input', function () { validateBio(); updatePreview(); });
  $('#password').on('input', validatePassword);
  $('#confirmPassword').on('input', validateConfirmPassword);

  /* ── Live Profile Preview (jQuery) ── */
  function updatePreview() {
    var name     = $('#fullName').val().trim();
    var campus   = $('#campus').val();
    var bio      = $('#bio').val().trim();
    var interests = $('#interests').val().trim();

    // Name & initials
    if (name) {
      var parts    = name.split(' ');
      var initials = parts.map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);
      $('#previewName').text(name);
      $('#previewAvatar').text(initials);
    } else {
      $('#previewName').text('Your Name');
      $('#previewAvatar').text('?');
    }

    // Campus
    $('#previewCampus').text(campus ? campus + ' Campus · Student' : 'Campus · Student');

    // Bio
    $('#previewBio').text(bio || 'Your bio will appear here as you type...');

    // Interests as tags
    var $interests = $('#previewInterests').empty();
    if (interests) {
      interests.split(',').forEach(function (item) {
        var trimmed = item.trim();
        if (trimmed) {
          $('<span class="tag">').text(trimmed).appendTo($interests);
        }
      });
    } else {
      $('<span class="tag">').css('opacity', 0.5).text('Your interests').appendTo($interests);
    }
  }

  /* ── Form Submission ── */
  $('#signupForm').on('submit', function (e) {
    e.preventDefault(); // Prevent default browser submission

    /* Run all validators */
    var isValid = validateFullName()
      & validateStudentNum()
      & validateCampus()
      & validateEmail()
      & validateInterests()
      & validateBio()
      & validatePassword()
      & validateConfirmPassword();

    if (!isValid) {
      // Scroll to first error
      var $firstError = $('.is-invalid').first();
      if ($firstError.length) {
        $('html, body').animate({ scrollTop: $firstError.offset().top - 120 }, 400);
      }
      return;
    }

    /* Build user object */
    var userData = {
      fullName:      $('#fullName').val().trim(),
      studentNum:    $('#studentNum').val().trim(),
      campus:        $('#campus').val(),
      email:         $('#email').val().trim(),
      interests:     $('#interests').val().trim(),
      bio:           $('#bio').val().trim(),
      registeredAt:  new Date().toISOString()
    };

    /* Save to localStorage (4. Store all captured user data) */
    localStorage.setItem('rc_user', JSON.stringify(userData));
    localStorage.setItem('rc_loggedIn', 'true');

    /* Visual feedback before redirect */
    $('#submitBtn').text('✓ Profile Created! Redirecting...').prop('disabled', true)
      .css('background', 'var(--success)');

    /* 5. Redirect to Profile page */
    setTimeout(function () {
      window.location.href = 'profile.html';
    }, 1200);
  });

});
