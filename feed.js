/**
 * feed.js — Interactive Feed System
 * Richfield Connect · Web Technology 511
 *
 * Features (jQuery-powered):
 * - A. Create Post: dynamic post creation (no page refresh)
 * - B. Like Functionality: like counter + toggle styling
 * - C. Delete Post: confirmation prompt + DOM removal
 * - 4.4 Data Persistence: localStorage save/reload
 * - 4.5 jQuery UI Enhancement: fade-in for new posts, nav hover animation
 */

$(document).ready(function () {

  /* ── Load current user ── */
  var rawUser = localStorage.getItem('rc_user');
  var user    = rawUser ? JSON.parse(rawUser) : null;
  var initials = '';

  if (user) {
    var parts = user.fullName.trim().split(' ');
    initials = parts.map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);

    /* Show composer, hide guest warning */
    $('#postComposer').show();
    $('#composerAvatar').text(initials);
    $('#composerName').text(user.fullName);
    $('#composerCampus').text(user.campus + ' Campus');
  } else {
    $('#guestWarning').show();
  }

  /* ── Character counter ── */
  $('#postContent').on('input', function () {
    var remaining = 500 - $(this).val().length;
    $('#charCount').text(remaining + ' characters remaining');
    if (remaining < 50) $('#charCount').css('color', 'var(--error)');
    else $('#charCount').css('color', 'var(--neutral-400)');
  });

  /* ── Load existing posts from localStorage ── */
  function loadPosts() {
    var posts = JSON.parse(localStorage.getItem('rc_posts') || '[]');
    var $list = $('#feedList').empty();

    if (posts.length === 0) {
      $('<div class="feed-empty"><span>💬</span><p>No posts yet — be the first to share something!</p></div>').appendTo($list);
    } else {
      /* Show newest first */
      posts.slice().reverse().forEach(function (post) {
        var $item = buildPostElement(post);
        $item.show().appendTo($list); /* already saved posts shown without fade */
      });
    }
    updateSidebarCount();
  }

  /* ── Build a post DOM element ── */
  function buildPostElement(post) {
    var postInitials = post.authorName
      ? post.authorName.trim().split(' ').map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2)
      : 'RC';

    var $item = $('<div class="feed-item">').attr('data-id', post.id);

    var headerHtml = '<div class="fi-header">'
      + '<div class="fi-avatar">' + postInitials + '</div>'
      + '<div>'
      +   '<div class="fi-name">' + $('<div>').text(post.authorName).html() + '</div>'
      +   '<div class="fi-campus">' + $('<div>').text(post.campus).html() + '</div>'
      + '</div>'
      + '<span class="fi-time">' + post.timestamp + '</span>'
      + '</div>';

    var contentHtml = '<p class="fi-content">' + $('<div>').text(post.content).html() + '</p>';

    var liked    = post.likedBy && user && post.likedBy.indexOf(user.studentNum) > -1;
    var likeClass = liked ? 'like-btn liked' : 'like-btn';

    var actionsHtml = '<div class="fi-actions">'
      + '<button class="' + likeClass + '" data-id="' + post.id + '">'
      +   '❤️ <span class="like-count">' + (post.likes || 0) + '</span>'
      + '</button>';

    /* Only show delete for posts by the current user */
    if (user && post.studentNum === user.studentNum) {
      actionsHtml += '<button class="delete-btn" data-id="' + post.id + '">🗑 Delete</button>';
    }
    actionsHtml += '</div>';

    $item.html(headerHtml + contentHtml + actionsHtml);
    return $item;
  }

  /* ── A. Create Post (no page refresh) ── */
  $('#postBtn').on('click', function () {
    if (!user) { alert('Please sign up first.'); return; }

    var content = $('#postContent').val().trim();
    if (!content) {
      $('#postContent').addClass('is-invalid').focus();
      return;
    }
    $('#postContent').removeClass('is-invalid');

    /* Build post object with timestamp and user info */
    var now       = new Date();
    var timestamp = now.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
      + ' · ' + now.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });

    var post = {
      id:         Date.now().toString(),
      content:    content,
      authorName: user.fullName,          /* username from stored profile */
      campus:     user.campus,
      studentNum: user.studentNum,
      timestamp:  timestamp,
      likes:      0,
      likedBy:    []
    };

    /* Save to localStorage immediately (4.4 Data Persistence) */
    var posts = JSON.parse(localStorage.getItem('rc_posts') || '[]');
    posts.push(post);
    localStorage.setItem('rc_posts', JSON.stringify(posts));

    /* Build and prepend the new post with FADE-IN effect (4.5 jQuery Effect) */
    var $newPost = buildPostElement(post);
    var $list    = $('#feedList');

    /* Remove empty-state if present */
    $list.find('.feed-empty').remove();

    $newPost.prependTo($list).fadeIn(500); /* Fade-in for newly created posts */

    /* Reset composer */
    $('#postContent').val('');
    $('#charCount').text('500 characters remaining').css('color', 'var(--neutral-400)');
    updateSidebarCount();
  });

  /* ── B. Like Functionality (jQuery event delegation) ── */
  $('#feedList').on('click', '.like-btn', function () {
    var $btn  = $(this);
    var postId = $btn.data('id');

    var posts = JSON.parse(localStorage.getItem('rc_posts') || '[]');
    var idx   = posts.findIndex(function (p) { return p.id == postId; });
    if (idx === -1) return;

    var post = posts[idx];
    var userId = user ? user.studentNum : 'guest_' + Math.random();

    if (!post.likedBy) post.likedBy = [];
    var likedIdx = post.likedBy.indexOf(userId);

    if (likedIdx > -1) {
      /* Unlike */
      post.likedBy.splice(likedIdx, 1);
      post.likes = Math.max(0, (post.likes || 1) - 1);
      $btn.removeClass('liked');
    } else {
      /* Like */
      post.likedBy.push(userId);
      post.likes = (post.likes || 0) + 1;
      $btn.addClass('liked');
    }

    /* Update counter visually via jQuery */
    $btn.find('.like-count').text(post.likes);
    /* Persist */
    posts[idx] = post;
    localStorage.setItem('rc_posts', JSON.stringify(posts));
  });

  /* ── C. Delete Post (with confirmation prompt) ── */
  $('#feedList').on('click', '.delete-btn', function () {
    var $btn   = $(this);
    var postId = $btn.data('id').toString();

    /* Confirmation prompt before deletion */
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) return;

    /* Remove from localStorage */
    var posts = JSON.parse(localStorage.getItem('rc_posts') || '[]');
    posts = posts.filter(function (p) { return p.id.toString() !== postId; });
    localStorage.setItem('rc_posts', JSON.stringify(posts));

    /* Remove from DOM */
    $btn.closest('.feed-item').fadeOut(350, function () {
      $(this).remove();
      if ($('#feedList').children('.feed-item').length === 0) {
        $('#feedList').html('<div class="feed-empty"><span>💬</span><p>No posts yet — be the first to share something!</p></div>');
      }
      updateSidebarCount();
    });
  });

  /* ── Update sidebar post count ── */
  function updateSidebarCount() {
    var count = JSON.parse(localStorage.getItem('rc_posts') || '[]').length;
    $('#sidebarPostCount').text(count);
  }

  /* ── Initial load ── */
  loadPosts();

});
