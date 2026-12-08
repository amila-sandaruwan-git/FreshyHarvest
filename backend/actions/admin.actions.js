"use server"
// File: app/admin/actions.js
// Purpose: Admin server actions.
// What this code does: Server action(s): backend business logic callable from app UI/server components.
// app/admin/actions.js

import { supabaseAdmin } from "@/backend/db/supabase-admin"
import { revalidatePath } from "next/cache"

export async function approveFarmer(farmerId, email) {
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .update({ status: 'active', role: 'farmer' })
    .eq('id', farmerId)

  if (profileError) {
    console.error("Error approving farmer:", profileError)
    throw new Error("Failed to approve farmer")
  }

  await supabaseAdmin.from('notifications').insert({
    user_id: farmerId,
    title: "Account Approved!",
    message: "Congratulations! Your farmer account has been approved. You can now log in and start listing your produce.",
    type: "success"
  })

  revalidatePath('/admin')
}

export async function rejectFarmer(farmerId, email) {
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .update({ status: 'rejected' })
    .eq('id', farmerId)

  if (profileError) {
    console.error("Error rejecting farmer:", profileError)
    throw new Error("Failed to reject farmer")
  }

  await supabaseAdmin.from('notifications').insert({
    user_id: farmerId,
    title: "Application Update",
    message: "Unfortunately, your farmer application was rejected. Please contact support if you believe this is a mistake.",
    type: "warning"
  })

  revalidatePath('/admin')
}

export async function deleteUserCompletely(userId) {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

  if (error) {
    console.error("Error deleting user:", error)
    throw new Error(error.message)
  }

  revalidatePath('/admin')
}

export async function sendAdminMessage(senderId, receiverId, content) {
  const { error: msgError } = await supabaseAdmin
    .from('messages')
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      content: content
    })

  if (msgError) {
    console.error("Error sending message:", msgError)
    throw new Error("Failed to send message")
  }

  await supabaseAdmin.from('notifications').insert({
    user_id: receiverId,
    title: "New Message from Admin",
    message: content.length > 50 ? content.substring(0, 50) + "..." : content,
    type: "info"
  })

  revalidatePath('/admin')
}

// NEW: Generate a signed URL for a private farmer document
export async function getDocSignedUrl(path) {
  if (!path) return null
  const { data, error } = await supabaseAdmin.storage
    .from('farmer-documents')
    .createSignedUrl(path, 60 * 60) // valid 1 hour
  if (error) {
    console.error("Signed URL error:", error)
    return null
  }
  return data.signedUrl
}

export async function sendBulkAdminMessage(senderId, receiverIds, content) {
  const ids = [...new Set((receiverIds || []).filter(Boolean))];
  if (!senderId || ids.length === 0 || !content?.trim()) {
    throw new Error("Missing recipients or message.");
  }

  const rows = ids.map((receiverId) => ({
    sender_id: senderId,
    receiver_id: receiverId,
    content,
  }));

  const { error: msgError } = await supabaseAdmin.from('messages').insert(rows);
  if (msgError) {
    console.error("Error sending bulk message:", msgError);
    throw new Error("Failed to send messages");
  }

  const notifRows = ids.map((user_id) => ({
    user_id,
    title: "New Message from Admin",
    message: content.length > 50 ? content.substring(0, 50) + "..." : content,
    type: "info",
  }));
  const { error: notifError } = await supabaseAdmin.from('notifications').insert(notifRows);
  if (notifError) {
    console.error("Error inserting bulk notifications:", notifError);
  }

  revalidatePath('/admin');
}
