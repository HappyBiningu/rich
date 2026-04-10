/**
 * profile.js — Profile Page Logic
 * Richfield Connect · Web Technology 511
 *
 * Dynamically populates the Profile page using data retrieved from localStorage.
 * NO hardcoded values are used — all data comes from the stored user object.
 * jQuery is used for all event handling and dynamic updates.
 */

$(document).ready(function () {

  /* ── Load user from localStorage ── */
  var rawUser = localStorage.getItem('rc_user');

  if (!rawUser) {
    /* No profile stored — show the "no profile" message */
    $('#noProfile').show();
    return;
  }

  var user = JSON.parse(rawUser);

  /* ── Show the profile page ── */
  $('#profilePage').fadeIn(400);

  /* ── Populate avatar initials ── */
  var parts    = user.fullName.trim().split(' ');
  var initials = parts.map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);
  $('#profileAvatar').text(initials);

  /* ── Populate all text fields dynamically ── */
  $('#profileName').text(user.fullName);
  $('#profileCampusEmail').text(user.campus + ' Campus  ·  ' + user.email);
  $('#profileBio').text(user.bio);
  $('#profileStudentNum').text(user.studentNum);
  $('#profileCampus').text(user.campus);
  $('#profileEmail').text(user.email);

  /* ── Format registration date ── */
  var date = new Date(user.registeredAt);
  var formatted = date.toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' });
  $('#profileDate').text(formatted);

  /* ── Render interest tags ── */
  var $tagsContainer = $('#profileInterestTags');
  user.interests.split(',').forEach(function (item) {
    var label = item.trim();
    if (label) {
      $('<span class="tag">').text(label).appendTo($tagsContainer);
    }
  });

  /* ── Load posts from localStorage and display recent ones ── */
  var allPosts = JSON.parse(localStorage.getItem('rc_posts') || '[]');
  /* Filter posts by this user's student number */
  var userPosts = allPosts.filter(function (p) { return p.studentNum === user.studentNum; });

  $('#profilePostCount').text(userPosts.length);

  if (userPosts.length > 0) {
    var $list = $('#profilePostsList').empty();
    /* Show most recent 5 posts */
    var recentPosts = userPosts.slice(-5).reverse();
    recentPosts.forEach(function (post) {
      var $item = $('<div class="profile-post-item fade-in">');
      var metaHtml = '<div class="ppi-meta">'
        + '<div class="ppi-avatar">' + initials + '</div>'
        + '<span class="ppi-name">' + user.fullName + '</span>'
        + '<span class="ppi-time">' + post.timestamp + '</span>'
        + '</div>';
      var contentHtml = '<p class="ppi-content">' + $('<div>').text(post.content).html() + '</p>';
      $item.html(metaHtml + contentHtml).appendTo($list);
    });
  }

  /* ── Slide toggle for profile sections (jQuery) ── */
  $('.toggle-header').on('click', function () {
    var targetId = $(this).data('target');
    var $body    = $('#' + targetId);
    var $icon    = $(this).find('.toggle-icon');

    $body.slideToggle(300);
    $icon.toggleClass('collapsed');
  });

  /* ── Logout button ── */
  $('#logoutBtn').on('click', function () {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('rc_loggedIn');
      $('#profilePage').fadeOut(400, function () {
        $('#noProfile').fadeIn(400);
      });
    }
  });

});
