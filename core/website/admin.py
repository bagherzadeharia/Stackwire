from django.contrib import admin

from website.models import Member, Message

class MessageAdmin(admin.ModelAdmin):
    list_display = (
        'full_name',
        'email',
        'subject',
        'created_at'
    )
    list_filter = (
        'created_at',
    )
    search_fields = (
        'full_name',
        'email',
        'subject',
        'content'
    )
    readonly_fields = (
        'full_name',
        'email',
        'subject',
        'content',
        'created_at',
    )
    ordering = (
        '-created_at',
    )

class MemberAdmin(admin.ModelAdmin):
    list_display = (
        'email',
    )
    search_fields = (
        'email',
    )
    ordering = (
        'email',
    )


admin.site.register(Message, MessageAdmin)
admin.site.register(Member, MemberAdmin)