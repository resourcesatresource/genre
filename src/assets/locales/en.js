export default {
  commons: {
    buttons: {
      update: {
        label: "Update",
      },
      change: {
        label: "Change",
      },
      cancel: {
        label: "Cancel",
      },
    },
  },
  auth: {
    tabs: {
      login: "Login",
      signup: "Sign Up",
    },
    login: {
      title: "Welcome back",
      subtitle: "Sign in to manage your genres and profile.",
      submit: "Login",
      forgotPasswordPrompt: "Forgot password?",
      forgotPasswordAction: "request here",
      switchPrompt: "Don't have an account?",
      switchAction: "Sign up",
    },
    signup: {
      title: "Create your account",
      subtitle: "Join to add, curate, and manage movie genres.",
      submit: "Create Account",
      switchPrompt: "Already have an account?",
      switchAction: "Login",
      toasts: {
        successful_signup: {
          label: "Account created successfully",
        },
      },
    },
    inputs: {
      name: {
        label: "Name",
        errors: {
          empty: {
            label: "Name cannot be empty",
          },
        },
      },
      email: {
        label: "Email",
        errors: {
          empty: {
            label: "Email cannot be empty",
          },
          invalid: {
            label: "Please enter a valid email address",
          },
        },
      },
      password: {
        label: "Password",
        errors: {
          empty: {
            label: "Password cannot be empty",
          },
          minLength: {
            label: "Password must be at least 8 characters",
          },
        },
      },
    },
  },
  login: {
    toasts: {
      successful_reset_request: {
        label: "Requested successfully",
      },
    },
    request_reset_password_modal: {
      title: "Reset password request",
      inputs: {
        email: {
          label: "Email",
          errors: {
            empty: {
              label: "Email cannot be empty",
            },
            invalid: {
              label: "Please enter a valid email address",
            },
          },
        },
      },
    },
  },
  change_password: {
    toasts: {
      successful_password_change: {
        label: "Password changed",
      },
    },
    inputs: {
      current_password: {
        label: "Current Password",
        errors: {
          empty: {
            label: "Current password field cannot be empty",
          },
        },
      },
      new_password: {
        label: "New Password",
        errors: {
          empty: {
            label: "New password field cannot be empty",
          },
          minLength: {
            label: "New password must be at least 8 characters",
          },
          sameAsCurrent: {
            label: "New password and current password cannot be the same",
          },
        },
      },
      confirmed_new_password: {
        label: "Confirm New Password",
        errors: {
          empty: {
            label: "Confirm password field cannot be empty",
          },
          notSame: {
            label: "New password and confirmed new password must be same",
          },
        },
      },
    },
  },
  moderation_management: {
    cards: {
      admin_list: {
        title: "Admin List",
        empty_state: {
          title:
            "No admins at the moment, Check if we have any requester to grant access!",
        },
      },
      requester_list: {
        title: "Requester List",
        empty_state: {
          title: "Currently no requests are found, Check after a while!",
        },
      },
    },
  },
  users_listing: {
    title: "Users list",
    empty_state: {
      title: "Oops, no user!",
    },
  },
  profile: {
    avatar: {
      change_button: "Change profile photo",
      remove_button: "Remove photo",
      upload_hint: "Click avatar to upload a new photo",
      toasts: {
        successful_update: "Profile photo updated.",
        successful_remove: "Profile photo removed.",
      },
      errors: {
        upload_failed: "Failed to process profile photo.",
      },
    },
    header: {
      change_button: "Change header image",
      upload_button: "Add header",
      remove_button: "Remove header",
      upload_hint: "Recommended 3:1 wide image (1500×500)",
      toasts: {
        successful_update: "Profile header updated.",
        successful_remove: "Profile header removed.",
      },
      errors: {
        upload_failed: "Failed to process header image.",
      },
    },
    security: {
      change_email: "Change email",
      change_password: "Change password",
      current_email: "Current email:",
      email_updated_toast: "Email address updated.",
    },
  },
  reset_password: {
    toasts: {
      successful_password_change: {
        label: "Password changed",
      },
      invalid_credentials: {
        label: "Invalid credentials",
      },
    },
    inputs: {
      new_password: {
        label: "New Password",
        errors: {
          empty: {
            label: "New password field cannot be empty",
          },
          minLength: {
            label: "New password must be at least 8 characters",
          },
        },
      },
      confirmed_new_password: {
        label: "Confirm New Password",
        errors: {
          empty: {
            label: "Confirm password field cannot be empty",
          },
          notSame: {
            label: "New password and confirmed new password must be same",
          },
        },
      },
    },
  },
  edit_profile: {
    inputs: {
      name: {
        label: "Name",
        placeholder: "Enter your name...",
        errors: {
          empty: {
            label: "Name field cannot be empty!",
          },
        },
      },
      username: {
        label: "Username",
        placeholder: "Enter username...",
        errors: {
          empty: {
            label: "Username field cannot be empty!",
          },
          invalid: {
            label:
              "Username can only contain letters, numbers, dots, hyphens, and underscores (no spaces).",
          },
        },
      },
    },
    toasts: {
      successful_profile_update: {
        label: "Profile updated.",
      },
    },
  },
};
