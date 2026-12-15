

export const checkRoleService = async ({user}) => {
    const { id, clerk_id, deleted_at, ...safeUser } = user.system;

    return {
        success: true,
        message: "User role.",
        data: {
            user: safeUser,
        },
    };
};