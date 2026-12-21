import $ from "jquery";

interface Book {
  _id: string;
  title: string;
  commentcount: number;
}

interface BookDetail {
  _id: string;
  title: string;
  comments: string[];
}

$(function () {
  const items: string[] = [];
  let itemsRaw: Book[] = [];

  $.getJSON("/api/books", function (data: Book[]) {
    itemsRaw = data;
    $.each(data, function (i, val) {
      items.push('<li class="bookItem" id="' + i + '">' + val.title + " - " + val.commentcount + " comments</li>");
      return i !== 14;
    });
    if (items.length >= 15) {
      items.push("<p>...and " + (data.length - 15) + " more!</p>");
    }
    $("<ul/>", {
      class: "listWrapper",
      html: items.join(""),
    }).appendTo("#display");
  });

  let comments: string[] = [];
  $("#display").on("click", "li.bookItem", function () {
    const book = itemsRaw[Number(this.id)];
    $("#detailTitle").html("<b>" + book.title + "</b> (id: " + book._id + ")");
    $.getJSON("/api/books/" + book._id, function (data: BookDetail) {
      comments = [];
      $.each(data.comments, function (_i, val) {
        comments.push("<li>" + val + "</li>");
      });
      comments.push(
        '<br><form id="newCommentForm"><input style="width:300px" type="text" class="form-control" id="commentToAdd" name="comment" placeholder="New Comment"></form>',
      );
      comments.push('<br><button class="btn btn-info addComment" id="' + data._id + '">Add Comment</button>');
      comments.push('<button class="btn btn-danger deleteBook" id="' + data._id + '">Delete Book</button>');
      $("#detailComments").html(comments.join(""));
    });
  });

  $("#bookDetail").on("click", "button.deleteBook", function () {
    $.ajax({
      url: "/api/books/" + this.id,
      type: "delete",
      success: function (data: string) {
        //update list
        $("#detailComments").html('<p style="color: red;">' + data + "<p><p>Refresh the page</p>");
      },
    });
  });

  $("#bookDetail").on("click", "button.addComment", function () {
    const newComment = String($("#commentToAdd").val() ?? "");
    $.ajax({
      url: "/api/books/" + this.id,
      type: "post",
      dataType: "json",
      data: $("#newCommentForm").serialize(),
      success: function () {
        comments.unshift(newComment); //adds new comment to top of list
        $("#detailComments").html(comments.join(""));
      },
    });
  });

  $("#newBook").on("click", function () {
    $.ajax({
      url: "/api/books",
      type: "post",
      dataType: "json",
      data: $("#newBookForm").serialize(),
      success: function () {
        //update list
      },
    });
  });

  $("#deleteAllBooks").on("click", function () {
    $.ajax({
      url: "/api/books",
      type: "delete",
      dataType: "json",
      data: $("#newBookForm").serialize(),
      success: function () {
        //update list
      },
    });
  });

  // For #sampleposting: update the form action url to test inputs book id
  $("#commentTest").on("submit", function () {
    const id = $("#idinputtest").val();
    $(this).attr("action", "/api/books/" + id);
  });
});
