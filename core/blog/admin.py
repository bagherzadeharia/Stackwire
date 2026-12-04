from django.contrib import admin
from django_summernote.admin import SummernoteModelAdmin

from blog.models import (
    Tag,
    Post,
    Comment,
    Category,
)

class TagAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'slug'
    )
    prepopulated_fields = {'slug': ('name',)}

class PostAdmin(SummernoteModelAdmin):
    list_display = (
        'title',
        'author__full_name',
        'is_published',
        'views',
        'created_at',
        'updated_at',
        'slug',
    )
    fields = (
        'title',
        'author',
        'content',
        'is_published',
        'tags',
        'category',
        'views',
        'slug',
    )
    list_filter = ()
    search_fields = ['title', 'content']
    summernote_fields = ('content',)

class CommentAdmin(admin.ModelAdmin):
    fields = (
        'post',
        'user',
        'content',
        'approved'
    )

class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'slug'
    )
    prepopulated_fields = {'slug': ('name',)}

admin.site.register(Tag, TagAdmin)
admin.site.register(Post, PostAdmin)
admin.site.register(Comment, CommentAdmin)
admin.site.register(Category, CategoryAdmin)
