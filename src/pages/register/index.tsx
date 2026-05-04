import React, { useState } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Input,
  Select,
  Button,
  SimpleGrid,
  FormControl,
  FormLabel,
  Container,
  useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const RegisterForm = () => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: "",
    calorieGoal: "2000",
    proteinGoal: "150",
    carbGoal: "450",
    fatGoal: "69",
  });
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 3. THE SAVE FUNCTION
  const handleSave = () => {
    localStorage.setItem("userProfile", JSON.stringify(formData));

    toast({
      title: "Profile Saved!",
      description: "Redirecting to your dashboard...",
      status: "success",
      duration: 2000,
      isClosable: true,
      position: "top",
    });

    window.location.href = "/Home";
  };

  const fullscreenBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color,color-dodge,multiply",
  };

  const glassVariant = {
    bg: "rgba(0, 0, 0, 0.25)", // Darkened slightly for better contrast on the colorful bg
    backdropFilter: "blur(20px) saturate(160%)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "32px",
  };

  const inputStyle = {
    bg: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    _focus: { borderColor: "#00E5FF", bg: "rgba(0,0,0,0.3)" },
  };

  return (
    // This Box ensures the background covers 100% of the viewport height and width
    <Box
      minH="100vh"
      w="100%"
      position="relative"
      bg="#0f0c292a"
      overflowX="hidden"
    >
      {/* 2. THE BACKGROUND LAYER (Fixed & Fullscreen) */}
      <MotionBox
        position="fixed"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex={0}
        {...fullscreenBg}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.7, 0.9, 0.7],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* 3. THE FORM CONTENT */}
      <Container maxW="container.sm" py={20} position="relative" zIndex={1}>
        <MotionBox
          {...glassVariant}
          p={10}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <VStack spacing={8} align="stretch">
            <Box textAlign="center">
              <Text
                fontSize="10px"
                fontWeight="900"
                color="whiteAlpha.600"
                letterSpacing="4px"
              >
                GET STARTED
              </Text>
              <Heading color="white" size="xl" fontWeight="900" mt={2}>
                CREATE PROFILE
              </Heading>
            </Box>

            <form>
              <VStack spacing={5}>
                <FormControl isRequired>
                  <FormLabel
                    fontSize="xs"
                    fontWeight="900"
                    color="whiteAlpha.700"
                  >
                    NAME
                  </FormLabel>
                  <Input placeholder="Franek" {...inputStyle} />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel
                    fontSize="xs"
                    fontWeight="900"
                    color="whiteAlpha.700"
                  >
                    EMAIL
                  </FormLabel>
                  <Input
                    type="email"
                    placeholder="franek@gmail.com"
                    {...inputStyle}
                  />
                </FormControl>

                <SimpleGrid columns={3} spacing={4} w="full">
                  <FormControl>
                    <FormLabel
                      fontSize="xs"
                      fontWeight="900"
                      color="whiteAlpha.700"
                    >
                      HEIGHT
                    </FormLabel>
                    <Input placeholder="180" {...inputStyle} />
                  </FormControl>
                  <FormControl>
                    <FormLabel
                      fontSize="xs"
                      fontWeight="900"
                      color="whiteAlpha.700"
                    >
                      WEIGHT
                    </FormLabel>
                    <Input placeholder="75" {...inputStyle} />
                  </FormControl>
                  <FormControl>
                    <FormLabel
                      fontSize="xs"
                      fontWeight="900"
                      color="whiteAlpha.700"
                    >
                      GENDER
                    </FormLabel>
                    <Select
                      {...inputStyle}
                      sx={{ "> option": { bg: "gray.800" } }}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </Select>
                  </FormControl>
                </SimpleGrid>

                <Box w="full" pt={4}>
                  <Text
                    fontSize="10px"
                    fontWeight="900"
                    color="whiteAlpha.500"
                    mb={4}
                    textAlign="center"
                    letterSpacing="2px"
                  >
                    DAILY TARGETS
                  </Text>
                  <FormControl isRequired mb={4}>
                    <FormLabel
                      fontSize="xs"
                      fontWeight="900"
                      color="whiteAlpha.700"
                    >
                      CALORIE GOAL
                    </FormLabel>
                    <Input
                      placeholder="2200"
                      fontSize="lg"
                      fontWeight="900"
                      {...inputStyle}
                    />
                  </FormControl>

                  <SimpleGrid columns={3} spacing={3}>
                    <VStack align="start" spacing={1}>
                      <Text color="#00E5FF" fontSize="10px" fontWeight="900">
                        PROTEIN
                      </Text>
                      <Input placeholder="150" {...inputStyle} />
                    </VStack>
                    <VStack align="start" spacing={1}>
                      <Text color="#FF9100" fontSize="10px" fontWeight="900">
                        CARBS
                      </Text>
                      <Input placeholder="250" {...inputStyle} />
                    </VStack>
                    <VStack align="start" spacing={1}>
                      <Text color="#F50057" fontSize="10px" fontWeight="900">
                        FAT
                      </Text>
                      <Input placeholder="70" {...inputStyle} />
                    </VStack>
                  </SimpleGrid>
                </Box>

                <Button
                  w="full"
                  h="60px"
                  bg="white"
                  color="black"
                  borderRadius="20px"
                  fontWeight="900"
                  fontSize="sm"
                  onClick={handleSave}
                  _hover={{
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                  }}
                  _active={{
                    backgroundColor: "transparent",
                  }}
                >
                  SAVE PROFILE & START
                </Button>
              </VStack>
            </form>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
};

export default RegisterForm;
